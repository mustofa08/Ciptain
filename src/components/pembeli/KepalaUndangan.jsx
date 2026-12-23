"use client";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { NavLink } from "@/components/Navbar";
import { StatusBadge } from "@/components/ui";

/** Judul dan tab yang sama di halaman isi, paket, dan tamu. */
export default function KepalaUndangan({ id, slug, title, status }) {
  const tabs = [
    { to: `/user/undangan/${id}`, label: "Isi undangan", end: true },
    { to: `/user/undangan/${id}/pesan`, label: "Paket" },
    { to: `/user/undangan/${id}/tamu`, label: "Tamu" },
  ];
  return (
    <div className="mb-6">
      <Link
        href="/user"
        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-teks-soft hover:text-utama"
      >
        <ArrowLeft size={18} aria-hidden="true" /> Undangan saya
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <StatusBadge status={status} />
        <a
          href={`/u/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-utama hover:underline"
        >
          <ExternalLink size={18} aria-hidden="true" /> Buka undangan
        </a>
      </div>
      <nav aria-label="Bagian undangan" className="mt-3 flex border-b border-[#c3d9e9]">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={(isActive) =>
              `-mb-px flex min-h-[48px] items-center border-b-4 px-3 font-semibold sm:px-5 ${
                isActive
                  ? "border-slime text-teks"
                  : "border-transparent text-teks-soft hover:text-utama"
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
