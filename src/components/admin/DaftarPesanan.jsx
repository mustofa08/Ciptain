"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { setOrderStatus } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import { EmptyState, PageHeader, StatTile, StatusBadge } from "@/components/ui";
import { displayPrice, formatDate, formatRupiah, normalizePhone } from "@/lib/format";
import { ORDER_STATUS, ORDER_STATUSES, whatsappLink } from "@/lib/orders";
import { callAction } from "@/lib/panggil";

const ALL = "Semua";
const REFRESH_MS = 30_000;

export default function DaftarPesanan({ orders }) {
  const { toast, confirm } = useFeedback();
  const router = useRouter();
  const [loading, startRefresh] = useTransition();
  const [filter, setFilter] = useState(ALL);
  const [savingId, setSavingId] = useState(null);
  const knownIds = useRef(null);

  const refresh = () => startRefresh(() => router.refresh());

  // Cek pesanan baru hanya saat halaman terlihat, supaya Neon bisa tidur.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    const fresh = knownIds.current ? orders.filter((o) => !knownIds.current.has(o.id)) : [];
    knownIds.current = new Set(orders.map((o) => o.id));
    if (fresh.length === 1) {
      toast(`Pesanan baru dari ${fresh[0].customerName}: ${fresh[0].templateName}`);
    } else if (fresh.length > 1) toast(`${fresh.length} pesanan baru masuk.`);
  }, [orders, toast]);

  const handleStatusChange = async (order, status) => {
    const agreed = await confirm({
      title: `Ubah status menjadi "${status}"?`,
      text: `Pesanan ${order.customerName}, ${order.templateName}.`,
      action: "Ubah status",
      danger: status === ORDER_STATUS.CANCELLED,
    });
    if (!agreed) return;

    setSavingId(order.id);
    const { error } = await callAction(setOrderStatus, order.id, status);
    setSavingId(null);
    toast(error || "Status pesanan diperbarui.", error ? "gagal" : "sukses");
  };

  const count = (status) => orders.filter((o) => o.status === status).length;
  const revenue = orders
    .filter((o) => o.status === ORDER_STATUS.DONE)
    .reduce((sum, o) => sum + o.price, 0);
  const shown = filter === ALL ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <PageHeader title="Pesanan" text="Pantau dan ubah status pesanan pelanggan.">
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="btn btn-garis btn-kecil"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          Muat ulang
        </button>
      </PageHeader>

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
            const phone = normalizePhone(order.customerPhone);
            return (
              <li key={order.id} className="panel grid gap-4 p-5 lg:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-lg font-semibold">{order.customerName}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1">
                    {order.templateName},{" "}
                    <span className="font-semibold">{displayPrice(order.price)}</span>
                  </p>
                  <p className="break-words text-sm text-gray-600">
                    {[formatDate(order.createdAt), order.paymentMethod, order.customerEmail]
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
                    aria-label={`Status pesanan ${order.customerName}`}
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
                        `Halo ${order.customerName}, ini admin Ciptain tentang pesanan ${order.templateName}.`,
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
  );
}
