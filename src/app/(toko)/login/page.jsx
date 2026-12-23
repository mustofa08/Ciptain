import { redirect } from "next/navigation";
import FormMasuk from "@/components/akun/FormMasuk";
import { getViewer } from "@/lib/session";
import { safeNext } from "@/lib/validasi";

export const metadata = { title: "Masuk" };

export default async function Page({ searchParams }) {
  const next = safeNext((await searchParams).next);
  const viewer = await getViewer();
  if (viewer) redirect(next || (viewer.isAdmin ? "/admin" : "/user"));
  return <FormMasuk next={next} />;
}
