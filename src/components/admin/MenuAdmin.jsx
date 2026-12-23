"use client";
import { ClipboardList, FileText, LayoutDashboard, Package, Settings, Users } from "lucide-react";
import { BottomNav, NavLink } from "@/components/Navbar";

const MENU = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Pesanan", icon: ClipboardList },
  { to: "/admin/templates", label: "Template", icon: FileText },
  { to: "/admin/packages", label: "Paket", icon: Package },
  { to: "/admin/users", label: "Pengguna", icon: Users },
  { to: "/admin/settings", label: "Akun", icon: Settings },
];

export function MenuSamping() {
  return (
    <nav aria-label="Admin" className="mt-6 hidden flex-1 flex-col gap-1 md:flex">
      {MENU.map(({ to, label, end, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={(isActive) =>
            `flex min-h-[44px] items-center gap-3 rounded-full px-4 font-semibold ${
              isActive ? "bg-lembut text-teks" : "hover:bg-utama-muda hover:text-utama"
            }`
          }
        >
          <Icon size={20} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export const MenuBawah = () => <BottomNav items={MENU} />;
