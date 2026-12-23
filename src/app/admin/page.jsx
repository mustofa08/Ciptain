import Link from "next/link";
import { Angka, PageHeader, StatusBadge } from "@/components/ui";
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
      <PageHeader
        title="Ringkasan"
        text={
          data.pending
            ? `${data.pending} pesanan menunggu diperiksa.`
            : "Tidak ada pesanan yang menunggu."
        }
      />

      <div className="mb-8 grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-[20px] bg-teks p-5 text-white sm:p-6">
          <p className="text-[#c9dbe9]">Pendapatan dari pesanan lunas</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums">
            {formatRupiah(data.revenue)}
          </p>
        </div>
        <Angka
          items={[
            ["Menunggu bayar", data.pending],
            ["Total pesanan", data.orders],
            ["Template", data.templates],
            ["Pengguna", data.users],
          ]}
        />
      </div>

      <section className="panel p-5 md:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg">Pesanan terbaru</h2>
          <Link href="/admin/orders" className="py-2 font-semibold text-utama hover:underline">
            Lihat semua
          </Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="py-8 text-center text-teks-soft">Belum ada pesanan masuk.</p>
        ) : (
          <ul className="divide-y">
            {data.recent.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{order.customerName}</p>
                  <p className="text-sm text-teks-soft">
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
