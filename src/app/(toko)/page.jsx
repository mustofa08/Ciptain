import Beranda from "@/components/toko/Beranda";
import { listActivePackages, listActiveTemplates } from "@/lib/queries";
import { getViewer } from "@/lib/session";

export default async function Page() {
  const [viewer, templates, packages] = await Promise.all([
    getViewer(),
    listActiveTemplates(8),
    listActivePackages(),
  ]);
  return <Beranda viewer={viewer} templates={templates} packages={packages} />;
}
