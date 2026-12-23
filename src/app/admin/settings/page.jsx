import PengaturanAkun from "@/components/akun/PengaturanAkun";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Akun admin" };

export default async function Page() {
  return <PengaturanAkun viewer={await requireRole("admin", "/admin/settings")} />;
}
