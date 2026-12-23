import FormLupaPassword from "@/components/akun/FormLupaPassword";
import { emailEnabled } from "@/lib/email";

export const metadata = { title: "Lupa password" };

export default function Page() {
  return <FormLupaPassword emailEnabled={emailEnabled} />;
}
