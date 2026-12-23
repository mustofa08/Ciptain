import { redirect } from "next/navigation";
import FormDaftar from "@/components/akun/FormDaftar";
import { getViewer } from "@/lib/session";
import { safeNext } from "@/lib/validasi";

export const metadata = { title: "Daftar" };

export default async function Page({ searchParams }) {
  const next = safeNext((await searchParams).next);
  if (await getViewer()) redirect(next || "/user");
  return <FormDaftar next={next} />;
}
