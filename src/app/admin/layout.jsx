import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { MenuBawah, MenuSamping } from "@/components/admin/MenuAdmin";
import TombolKeluar from "@/components/TombolKeluar";
import { Logo } from "@/components/ui";
import { requireRole } from "@/lib/session";

export const metadata = { title: { default: "Admin", template: "%s | Ciptain Admin" } };

export default async function AdminLayout({ children }) {
  const viewer = await requireRole("admin", "/admin");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 md:flex">
      <aside className="flex items-center justify-between border-b bg-white px-5 py-3 text-gray-700 shadow-sm md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:shrink-0 md:flex-col md:items-stretch md:justify-start md:px-4 md:py-6">
        <Link href="/admin" className="md:px-3" aria-label="Ciptain Admin">
          <Logo suffix="Admin" />
        </Link>
        <p className="mt-3 hidden truncate px-3 text-sm text-gray-500 md:block">{viewer.name}</p>

        <MenuSamping />

        <div className="flex gap-1 md:flex-col">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-semibold hover:bg-blue-50"
          >
            <ExternalLink size={20} aria-hidden="true" />
            <span className="sr-only md:not-sr-only">Lihat toko</span>
          </Link>
          <TombolKeluar className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-semibold text-red-600 hover:bg-red-50">
            <LogOut size={20} aria-hidden="true" />
            <span className="sr-only md:not-sr-only">Keluar</span>
          </TombolKeluar>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-8 pb-24 md:px-10 md:pb-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <MenuBawah />
    </div>
  );
}
