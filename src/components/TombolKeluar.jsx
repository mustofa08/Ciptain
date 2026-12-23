"use client";
import { useFeedback } from "@/components/Feedback";
import { authClient } from "@/lib/auth-client";

export default function TombolKeluar({ className, children }) {
  const { toast } = useFeedback();
  const logout = async () => {
    const { error } = await authClient.signOut();
    if (error) toast("Belum bisa keluar. Periksa internetmu, lalu coba lagi.", "gagal");
    // Muat ulang penuh, supaya data akun lama tidak tersisa di halaman.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign("/");
  };
  return (
    <button type="button" onClick={logout} className={className}>
      {children}
    </button>
  );
}
