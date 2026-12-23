"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/authErrors";

/** status: "siap", atau "belum" saat GOOGLE_CLIENT_ID di komputer lokal masih kosong. */
export default function TombolGoogle({ next, from, status, link, onError, children }) {
  const [busy, setBusy] = useState(false);

  // Tombol aktif lagi kalau pengguna menekan Kembali dari halaman Google.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const start = async () => {
    setBusy(true);
    const query = next ? `?next=${encodeURIComponent(next)}` : "";
    const { error } = await (link ? authClient.linkSocial : authClient.signIn.social)({
      provider: "google",
      callbackURL: next || (link ? from : "/user"),
      errorCallbackURL: link ? from : `${from}${query}`,
    });
    if (error) {
      setBusy(false);
      onError(authErrorMessage(error));
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={start}
        disabled={busy || status !== "siap"}
        className="btn btn-garis w-full"
      >
        {busy ? (
          <Loader2 size={20} className="animate-spin" aria-hidden="true" />
        ) : (
          <FcGoogle size={22} aria-hidden="true" />
        )}
        {children ?? "Lanjutkan dengan Google"}
      </button>
      {status === "belum" && (
        <p className="mt-2 text-center text-sm text-teks-soft">
          Belum aktif. Isi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.local dulu.
        </p>
      )}
    </>
  );
}
