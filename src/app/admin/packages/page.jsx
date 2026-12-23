import DaftarPaket from "@/components/admin/DaftarPaket";
import { listPackages } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Paket dan harga" };

export default async function Page() {
  await requireRole("admin", "/admin/packages");
  return <DaftarPaket packages={await listPackages()} />;
}
