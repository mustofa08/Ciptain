import Beranda from "@/components/toko/Beranda";
import { listActiveTemplates } from "@/lib/queries";
import { getViewer } from "@/lib/session";

export default async function Page() {
  const [viewer, templates] = await Promise.all([getViewer(), listActiveTemplates(8)]);
  return <Beranda viewerName={viewer?.name} latest={templates} />;
}
