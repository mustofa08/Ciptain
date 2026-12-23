import { redirect } from "next/navigation";
import FormDaftar from "@/components/akun/FormDaftar";
import { googleErrorMessage } from "@/lib/authErrors";
import { getViewer, googleStatus } from "@/lib/session";
import { safeNext } from "@/lib/validasi";

export const metadata = { title: "Daftar" };

export default async function Page({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await getViewer()) redirect(next || "/user");
  return (
    <FormDaftar next={next} google={googleStatus()} googleError={googleErrorMessage(query.error)} />
  );
}
