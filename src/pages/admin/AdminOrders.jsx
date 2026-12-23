import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  EmptyState,
  LoadError,
  Loading,
  PageHeader,
  StatTile,
  StatusBadge,
} from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useFeedback } from "../../hooks/useFeedback";
import { fetchAll, mutate } from "../../lib/db";
import {
  displayPrice,
  formatDate,
  formatRupiah,
  normalizePhone,
  parsePrice,
} from "../../lib/format";
import { ORDER_STATUS, ORDER_STATUSES, whatsappLink } from "../../lib/orders";
import { supabase } from "../../lib/supabaseClient";

const ALL = "Semua";

export default function AdminOrders() {
  const { profile } = useAuth();
  const { toast, confirm } = useFeedback();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState(ALL);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      setOrders(
        await fetchAll(() =>
          supabase.from("orders").select("*").order("created_at", { ascending: false }).order("id"),
        ),
      );
    } catch (err) {
      console.error("Gagal memuat pesanan:", err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        ({ eventType, new: row, old }) => {
          setOrders((prev) => {
            if (eventType === "DELETE") return prev.filter((o) => o.id !== old.id);
            if (prev.some((o) => o.id === row.id)) {
              return prev.map((o) => (o.id === row.id ? { ...o, ...row } : o));
            }
            return eventType === "INSERT" ? [row, ...prev] : prev;
          });
          if (eventType === "INSERT") {
            toast(`Pesanan baru dari ${row.customer_name}: ${row.template_name}`);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders, toast]);

  const handleStatusChange = async (order, status) => {
    const agreed = await confirm({
      title: `Ubah status menjadi "${status}"?`,
      text: `Pesanan ${order.customer_name}, ${order.template_name}.`,
      action: "Ubah status",
      danger: status === ORDER_STATUS.CANCELLED,
    });
    if (!agreed) return;

    setSavingId(order.id);
    try {
      await mutate(supabase.from("orders").update({ status }).eq("id", order.id));
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      toast("Status pesanan diperbarui.");

      const { error } = await supabase.from("order_logs").insert([
        {
          order_id: order.id,
          old_status: order.status,
          new_status: status,
          changed_by: profile.username || "Admin",
        },
      ]);
      if (error) console.warn("Riwayat status tidak tercatat:", error.message);
    } catch (err) {
      console.error("Gagal mengubah status:", err);
      toast("Status gagal diubah. Coba lagi.", "gagal");
    } finally {
      setSavingId(null);
    }
  };

  const count = (status) => orders.filter((o) => o.status === status).length;
  const revenue = orders
    .filter((o) => o.status === ORDER_STATUS.DONE)
    .reduce((sum, o) => sum + parsePrice(o.price), 0);
  const shown = filter === ALL ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <PageHeader title="Pesanan" text="Pantau dan ubah status pesanan pelanggan.">
        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="btn btn-garis btn-kecil"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          Muat ulang
        </button>
      </PageHeader>

      {failed ? (
        <LoadError text="Pesanan gagal dimuat" onRetry={fetchOrders} />
      ) : loading && orders.length === 0 ? (
        <Loading text="Memuat pesanan..." />
      ) : (
        <>
          <div className="mb-8 sm:max-w-sm">
            <StatTile
              label="Pendapatan dari pesanan selesai"
              value={formatRupiah(revenue)}
              className="from-emerald-700 to-teal-700"
            />
          </div>

          <div role="group" aria-label="Filter status" className="mb-5 flex flex-wrap gap-2">
            {[ALL, ...ORDER_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                className="chip"
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
              >
                {status} ({status === ALL ? orders.length : count(status)})
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <EmptyState title="Tidak ada pesanan di sini" />
          ) : (
            <ul className="space-y-4">
              {shown.map((order) => {
                const phone = normalizePhone(order.customer_phone);
                return (
                  <li key={order.id} className="panel grid gap-4 p-5 lg:grid-cols-[1fr_auto]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-lg font-semibold">{order.customer_name}</p>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="mt-1">
                        {order.template_name},{" "}
                        <span className="font-semibold">{displayPrice(order.price)}</span>
                      </p>
                      <p className="break-words text-sm text-gray-600">
                        {[formatDate(order.created_at), order.payment_method, order.customer_email]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {order.note && (
                        <p className="mt-3 whitespace-pre-line break-words rounded-lg bg-gray-50 p-3 text-sm">
                          <strong>Catatan:</strong> {order.note}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-stretch">
                      <select
                        aria-label={`Status pesanan ${order.customer_name}`}
                        value={order.status}
                        disabled={savingId === order.id}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                        className="kolom w-auto"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                      {phone && (
                        <a
                          href={whatsappLink(
                            phone,
                            `Halo ${order.customer_name}, ini admin Ciptain tentang pesanan ${order.template_name}.`,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-garis btn-kecil"
                        >
                          <FaWhatsapp size={18} aria-hidden="true" /> Chat
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </>
  );
}
