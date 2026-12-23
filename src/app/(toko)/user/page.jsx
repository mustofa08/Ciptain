import Link from "next/link";
import { LogOut, UserCog } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import TombolKeluar from "@/components/TombolKeluar";
import { EmptyState, PageHeader, StatTile, StatusBadge } from "@/components/ui";
import { displayPrice, formatDate } from "@/lib/format";
import { ADMIN_WA, ORDER_STATUS, orderMessage, whatsappLink } from "@/lib/orders";
import { listFavoriteIds, listOrdersOf } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Akun" };

export default async function UserDashboard() {
  const viewer = await requireRole("user", "/user");
  const [orders, favoriteIds] = await Promise.all([
    listOrdersOf(viewer.id),
    listFavoriteIds(viewer),
  ]);
  const done = orders.filter((o) => o.status === ORDER_STATUS.DONE).length;

  return (
    <div className="wadah py-10">
      <PageHeader title={`Halo, ${viewer.name}`} text="Pesanan dan akunmu ada di sini.">
        <Link href="/user/profile" className="btn btn-garis btn-kecil">
          <UserCog size={18} aria-hidden="true" /> Profil
        </Link>
        <TombolKeluar className="btn btn-garis btn-kecil text-red-600">
          <LogOut size={18} aria-hidden="true" /> Keluar
        </TombolKeluar>
      </PageHeader>

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatTile label="Total pesanan" value={orders.length} />
        <StatTile label="Selesai" value={done} />
        <Link href="/shop?favorit=1" className="col-span-2 rounded-2xl sm:col-span-1">
          <StatTile label="Favorit" value={favoriteIds.length} />
        </Link>
      </div>

      <h2 className="mb-4 text-xl">Pesanan saya</h2>
      {orders.length === 0 ? (
        <EmptyState
          title="Belum ada pesanan"
          text="Pilih template dulu, lalu pesananmu muncul di sini."
        >
          <Link href="/shop" className="btn btn-utama">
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
                <p className="font-semibold">{order.templateName}</p>
                <p className="text-sm text-gray-600">
                  {formatDate(order.createdAt)}, {order.paymentMethod}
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
