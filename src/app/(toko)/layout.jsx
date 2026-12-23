import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { SiTiktok } from "react-icons/si";
import Navbar from "@/components/Navbar";
import { Logo } from "@/components/ui";
import { ADMIN_WA, whatsappLink } from "@/lib/orders";
import { getViewer } from "@/lib/session";

const SOCIALS = [
  { label: "WhatsApp", href: whatsappLink(ADMIN_WA), icon: FaWhatsapp },
  { label: "Instagram", href: "https://www.instagram.com/ciptain_studio/", icon: FaInstagram },
  { label: "TikTok", href: "https://www.tiktok.com/@ciptain_studio", icon: SiTiktok },
];

export default async function TokoLayout({ children }) {
  const viewer = await getViewer();
  return (
    <div className="flex min-h-screen flex-col pb-[60px] md:pb-0">
      <Navbar signedIn={!!viewer} isAdmin={!!viewer?.isAdmin} />
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-white py-10">
        <div className="wadah flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo />
            <p className="mt-2 text-teks-soft">
              © {new Date().getFullYear()} Ciptain. Undangan pernikahan digital.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6">
            {SOCIALS.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 font-semibold hover:text-utama"
              >
                <Icon size={20} aria-hidden="true" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
