"use client";
import { usePathname } from "next/navigation";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { SiTiktok } from "react-icons/si";
import { Gelombang, Logo, Maskot } from "@/components/ui";
import { ADMIN_WA, whatsappLink } from "@/lib/orders";

const SOCIALS = [
  { label: "WhatsApp", href: whatsappLink(ADMIN_WA), icon: FaWhatsapp },
  { label: "Instagram", href: "https://www.instagram.com/ciptain_studio/", icon: FaInstagram },
  { label: "TikTok", href: "https://www.tiktok.com/@ciptain_studio", icon: SiTiktok },
];

function AjakanTanya() {
  return (
    <div className="wadah flex flex-col items-center gap-6 pb-14 text-center md:flex-row md:gap-10 md:pb-20 md:text-left">
      <Maskot pose="slime-sapa" className="w-44 shrink-0 md:w-56" />
      <div className="flex-1">
        <h2 className="judul-bagian">Masih ragu? Tanya dulu</h2>
        <p className="mt-3 text-lg text-[#c9dbe9]">
          Ceritakan acaramu ke admin. Kami membalas lewat WhatsApp.
        </p>
      </div>
      <a
        href={whatsappLink(ADMIN_WA, "Halo Admin, saya mau bertanya tentang undangan digital.")}
        target="_blank"
        rel="noreferrer"
        className="btn btn-utama px-8"
      >
        <FaWhatsapp size={20} aria-hidden="true" /> Tanya admin
      </a>
    </div>
  );
}

/** Blok biru tua di bawah semua halaman toko. Ajakannya hanya di halaman depan. */
export default function KakiHalaman() {
  const isHome = usePathname() === "/";
  return (
    <footer className="relative bg-teks pt-28 text-white md:pt-36">
      <Gelombang className="text-latar" />
      {isHome && <AjakanTanya />}
      <div
        className={`wadah flex flex-col gap-6 pb-10 sm:flex-row sm:items-center sm:justify-between ${
          isHome ? "border-t border-white/15 pt-10" : ""
        }`}
      >
        <div>
          <Logo />
          <p className="mt-2 text-[#c9dbe9]">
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
              className="inline-flex min-h-[44px] items-center gap-2 font-semibold hover:text-slime"
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
