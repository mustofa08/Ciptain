import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, UserCog } from "lucide-react";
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
import { useFavorites } from "../../hooks/useFavorites";
import { fetchAll } from "../../lib/db";
import { displayPrice, formatDate } from "../../lib/format";
import { ADMIN_WA, ORDER_STATUS, orderMessage, whatsappLink } from "../../lib/orders";
import { supabase } from "../../lib/supabaseClient";

export default function UserDashboard() {
  const { user, profile, logout } = useAuth();
  const { favoriteIds } = useFavorites();
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);
  const userId = user.id;

  const loadOrders = useCallback(async () => {
    setFailed(false);
    setOrders(null);
    try {
      setOrders(
        await fetchAll(() =>
          supabase
            .from("orders")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id"),
        ),
      );
    } catch (err) {
      console.error("Gagal memuat pesanan:", err);
      setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const name = profile.username || user.email?.split("@")[0] || "Pengguna";
  const done = orders?.filter((o) => o.status === ORDER_STATUS.DONE).length;

  return (
    <div className="wadah py-10">
      <PageHeader title={`Halo, ${name}`} text="Pesanan dan akunmu ada di sini.">
        <Link to="/user/profile" className="btn btn-garis btn-kecil">
          <UserCog size={18} aria-hidden="true" /> Profil
        </Link>
        <button type="button" onClick={logout} className="btn btn-garis btn-kecil text-red-600">
          <LogOut size={18} aria-hidden="true" /> Keluar
        </button>
      </PageHeader>

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatTile label="Total pesanan" value={orders?.length ?? "-"} />
        <StatTile label="Selesai" value={done ?? "-"} />
        <Link to="/shop?favorit=1" className="col-span-2 rounded-2xl sm:col-span-1">
          <StatTile label="Favorit" value={favoriteIds.size} />
        </Link>
      </div>

      <h2 className="mb-4 text-xl">Pesanan saya</h2>
      {failed ? (
        <LoadError text="Pesanan gagal dimuat" onRetry={loadOrders} />
      ) : !orders ? (
        <Loading text="Memuat pesanan..." />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Belum ada pesanan"
          text="Pilih template dulu, lalu pesananmu muncul di sini."
        >
          <Link to="/shop" className="btn btn-utama">
            Pilih template
          </Link>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-semibold">{order.template_name}</p>
                <p className="text-sm text-gray-600">
                  {formatDate(order.created_at)}, {order.payment_method}
                </p>
                <p className="mt-1 font-semibold text-utama">{displayPrice(order.price)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={order.status} />
                {order.status === ORDER_STATUS.PENDING && (
                  <a
                    href={whatsappLink(ADMIN_WA, orderMessage(order))}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-garis btn-kecil"
                  >
                    <FaWhatsapp size={18} aria-hidden="true" /> Konfirmasi
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
