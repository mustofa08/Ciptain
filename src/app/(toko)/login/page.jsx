import { redirect } from "next/navigation";
import FormMasuk from "@/components/akun/FormMasuk";
import { googleErrorMessage } from "@/lib/authErrors";
import { getViewer, googleStatus } from "@/lib/session";
import { safeNext } from "@/lib/validasi";

export const metadata = { title: "Masuk" };

export default async function Page({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const viewer = await getViewer();
  if (viewer) redirect(next || (viewer.isAdmin ? "/admin" : "/user"));
  return (
    <FormMasuk next={next} google={googleStatus()} googleError={googleErrorMessage(query.error)} />
  );
}
