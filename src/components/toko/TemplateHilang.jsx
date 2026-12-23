import Link from "next/link";
import { EmptyState } from "@/components/ui";

export default function TemplateHilang() {
  return (
    <div className="wadah py-16">
      <EmptyState title="Template tidak ditemukan" text="Mungkin sudah tidak dijual lagi.">
        <Link href="/shop" className="btn btn-utama">
          Lihat template lain
        </Link>
      </EmptyState>
    </div>
  );
}
