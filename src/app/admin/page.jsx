import Link from "next/link";
import { PageHeader, StatTile, StatusBadge } from "@/components/ui";
import { formatDate, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/orders";
import { getSummary } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Ringkasan" };

export default async function AdminDashboard() {
  await requireRole("admin", "/admin");
  const data = await getSummary();

  return (
    <>
      <PageHeader title="Ringkasan" text="Pesanan, template, dan pengguna Ciptain." />

      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatTile
          label="Pendapatan (lunas)"
          value={formatRupiah(data.revenue)}
          className="col-span-2 from-emerald-700 to-teal-700 lg:col-span-1"
        />
        <StatTile label="Total pesanan" value={data.orders} />
        <StatTile
          label="Menunggu bayar"
          value={data.pending}
          className="from-amber-700 to-orange-700"
        />
        <StatTile label="Template" value={data.templates} />
        <StatTile label="Pengguna" value={data.users} />
        <StatTile label="Admin" value={data.admins} />
      </div>

      <section className="panel p-5 md:p-7">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg">Pesanan terbaru</h2>
          <Link href="/admin/orders" className="py-2 font-semibold text-utama hover:underline">
            Lihat semua
          </Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="py-8 text-center text-gray-600">Belum ada pesanan masuk.</p>
        ) : (
          <ul className="divide-y">
            {data.recent.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{order.customerName}</p>
                  <p className="text-sm text-gray-600">
                    {orderCode(order.number)}, paket {order.plan.name},{" "}
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold tabular-nums">{formatRupiah(order.price)}</span>
                  <StatusBadge status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
