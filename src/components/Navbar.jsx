"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutDashboard, LogIn, ShoppingBag } from "lucide-react";
import { Logo } from "./ui";

/** Link menu yang tahu apakah halamannya sedang dibuka. */
export function NavLink({ to, end, className, children }) {
  const pathname = usePathname();
  const isActive = pathname === to || (!end && pathname.startsWith(`${to}/`));
  return (
    <Link href={to} aria-current={isActive ? "page" : undefined} className={className(isActive)}>
      {children}
    </Link>
  );
}

export default function Navbar({ signedIn, isAdmin }) {
  const account = signedIn
    ? {
        to: isAdmin ? "/admin" : "/user",
        label: isAdmin ? "Admin" : "Undanganku",
        icon: LayoutDashboard,
      }
    : { to: "/login", label: "Masuk", icon: LogIn };

  const items = [
    { to: "/", label: "Beranda", icon: Home, end: true },
    { to: "/shop", label: "Template", icon: ShoppingBag },
    account,
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md">
        <div className="wadah flex min-h-[60px] items-center justify-between gap-6">
          <Link href="/" aria-label="Ciptain, ke beranda">
            <Logo />
          </Link>
          <nav aria-label="Utama" className="hidden items-center gap-7 md:flex">
            {items.slice(0, 2).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={(isActive) =>
                  `py-3 font-semibold hover:text-utama ${isActive ? "text-utama" : "text-gray-700"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              href={account.to}
              className="btn btn-kecil border-utama text-utama hover:bg-utama-muda"
            >
              {account.label}
            </Link>
          </nav>
        </div>
      </header>
      <BottomNav items={items} />
    </>
  );
}

export function BottomNav({ items }) {
  return (
    <nav
      aria-label="Menu bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-white shadow-lg pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex">
        {items.map(({ to, label, end, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={(isActive) =>
              `flex min-h-[60px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
                isActive ? "text-utama" : "text-teks-soft"
              }`
            }
          >
            <Icon size={22} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
