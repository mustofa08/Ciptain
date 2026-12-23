import PengaturanAkun from "@/components/akun/PengaturanAkun";
import { googleErrorMessage } from "@/lib/authErrors";
import { getSignInMethods } from "@/lib/queries";
import { googleStatus, requireRole } from "@/lib/session";

export const metadata = { title: "Akun admin" };

export default async function Page({ searchParams }) {
  const viewer = await requireRole("admin", "/admin/settings");
  const [query, methods] = await Promise.all([searchParams, getSignInMethods(viewer.id)]);
  const settings = (
    <PengaturanAkun
      viewer={viewer}
      path="/admin/settings"
      google={googleStatus()}
      googleError={googleErrorMessage(query.error)}
      {...methods}
    />
  );
  return settings;
}
