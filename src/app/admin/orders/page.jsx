import DaftarPesanan from "@/components/admin/DaftarPesanan";
import { listOrders } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Pesanan" };

export default async function Page() {
  await requireRole("admin", "/admin/orders");
  return <DaftarPesanan orders={await listOrders()} />;
}
