import PengaturanAkun from "@/components/akun/PengaturanAkun";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Akun saya" };

export default async function Page() {
  const viewer = await requireRole("user", "/user/profile");
  return (
    <div className="wadah py-10">
      <PengaturanAkun viewer={viewer} />
    </div>
  );
}
