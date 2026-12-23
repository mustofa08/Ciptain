import DaftarPengguna from "@/components/admin/DaftarPengguna";
import { listUsers } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Pengguna" };

export default async function Page() {
  const viewer = await requireRole("admin", "/admin/users");
  return <DaftarPengguna myId={viewer.id} users={await listUsers()} />;
}
