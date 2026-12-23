import FormResetPassword from "@/components/akun/FormResetPassword";

export const metadata = { title: "Password baru" };

export default async function Page({ searchParams }) {
  const { token } = await searchParams;
  return <FormResetPassword token={typeof token === "string" ? token : null} />;
}
