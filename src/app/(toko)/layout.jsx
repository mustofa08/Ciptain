import Bantuan from "@/components/Bantuan";
import KakiHalaman from "@/components/KakiHalaman";
import Navbar from "@/components/Navbar";
import { getViewer } from "@/lib/session";

export default async function TokoLayout({ children }) {
  const viewer = await getViewer();
  return (
    <div className="flex min-h-screen flex-col bg-latar pb-[60px] md:pb-0">
      <Navbar signedIn={!!viewer} isAdmin={!!viewer?.isAdmin} />
      <main className="flex-1">{children}</main>
      <KakiHalaman />
      <Bantuan />
    </div>
  );
}
