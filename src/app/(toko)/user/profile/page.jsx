import PengaturanAkun from "@/components/akun/PengaturanAkun";
import { googleErrorMessage } from "@/lib/authErrors";
import { getSignInMethods } from "@/lib/queries";
import { googleStatus, requireRole } from "@/lib/session";

export const metadata = { title: "Akun saya" };

export default async function Page({ searchParams }) {
  const viewer = await requireRole("user", "/user/profile");
  const [query, methods] = await Promise.all([searchParams, getSignInMethods(viewer.id)]);
  const settings = (
    <PengaturanAkun
      viewer={viewer}
      path="/user/profile"
      google={googleStatus()}
      googleError={googleErrorMessage(query.error)}
      {...methods}
    />
  );
  return <div className="wadah py-10">{settings}</div>;
}
