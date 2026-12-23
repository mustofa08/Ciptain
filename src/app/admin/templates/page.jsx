import DaftarTemplate from "@/components/admin/DaftarTemplate";
import { listAllTemplates, listCategories } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Kelola template" };

export default async function Page() {
  await requireRole("admin", "/admin/templates");
  const [templates, categories] = await Promise.all([listAllTemplates(), listCategories()]);
  return <DaftarTemplate templates={templates} categories={categories} />;
}
