import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { BottomNav } from "../components/Navbar";
import { Logo } from "../components/ui";
import { useAuth } from "../hooks/useAuth";

const MENU = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Pesanan", icon: ClipboardList },
  { to: "/admin/templates", label: "Template", icon: FileText },
  { to: "/admin/users", label: "Pengguna", icon: Users },
  { to: "/admin/settings", label: "Akun", icon: Settings },
];

export default function AdminLayout() {
  const { profile, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 md:flex">
      <aside className="flex items-center justify-between border-b bg-white px-5 py-3 text-gray-700 shadow-sm md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:shrink-0 md:flex-col md:items-stretch md:justify-start md:px-4 md:py-6">
        <Link to="/admin" className="md:px-3" aria-label="Ciptain Admin">
          <Logo suffix="Admin" />
        </Link>
        <p className="mt-3 hidden truncate px-3 text-sm text-gray-500 md:block">
          {profile?.username || "Administrator"}
        </p>

        <nav aria-label="Admin" className="mt-6 hidden flex-1 flex-col gap-1 md:flex">
          {MENU.map(({ to, label, end, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-semibold ${
                  isActive ? "bg-blue-100 text-blue-700" : "hover:bg-blue-50 hover:text-utama"
                }`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex gap-1 md:flex-col">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-semibold hover:bg-blue-50"
          >
            <ExternalLink size={20} aria-hidden="true" />
            <span className="sr-only md:not-sr-only">Lihat toko</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut size={20} aria-hidden="true" />
            <span className="sr-only md:not-sr-only">Keluar</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-8 pb-24 md:px-10 md:pb-12">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
      <BottomNav items={MENU} />
    </div>
  );
}
