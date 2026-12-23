"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/ui";

export default function TidakDitemukan() {
  const router = useRouter();
  return (
    <div className="wadah flex min-h-[80vh] items-center justify-center py-12">
      <EmptyState
        title="Halaman tidak ditemukan"
        text="Mungkin alamatnya salah ketik, atau halamannya sudah dipindahkan."
      >
        <Link href="/" className="btn btn-utama">
          Ke beranda
        </Link>
        <button type="button" onClick={() => router.back()} className="btn btn-garis">
          Kembali
        </button>
      </EmptyState>
    </div>
  );
}
