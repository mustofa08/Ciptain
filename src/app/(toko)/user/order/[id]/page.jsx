import FormPesanan from "@/components/toko/FormPesanan";
import TemplateHilang from "@/components/toko/TemplateHilang";
import { getActiveTemplate } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Pesan template" };

export default async function Page({ params }) {
  const { id } = await params;
  const viewer = await requireRole("user", `/user/order/${id}`);
  const template = await getActiveTemplate(decodeURIComponent(id));
  if (!template) return <TemplateHilang />;
  return <FormPesanan viewer={viewer} template={template} />;
}
