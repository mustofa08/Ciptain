import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import EditorBaru from "@/components/pembeli/EditorBaru";
import TemplateHilang from "@/components/toko/TemplateHilang";
import { EmptyState } from "@/components/ui";
import { getActiveTemplate } from "@/lib/queries";
import { getViewer } from "@/lib/session";

export const metadata = { title: "Buat undangan", robots: { index: false } };

export default async function Page({ params, searchParams }) {
  const [{ id }, query, viewer] = await Promise.all([params, searchParams, getViewer()]);
  const template = await getActiveTemplate(decodeURIComponent(id));
  if (!template) return <TemplateHilang />;
  if (viewer?.isAdmin) {
    return (
      <div className="wadah py-16">
        <EmptyState
          title="Undangan dibuat dari akun pembeli"
          text="Kamu sedang masuk sebagai admin. Keluar dulu, atau lihat contohnya saja."
        >
          <Link href={`/contoh/${template.id}`} className="btn btn-utama">
            Lihat contoh
          </Link>
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="wadah py-8">
      <Link
        href={`/template/${template.id}`}
        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-teks-soft hover:text-utama"
      >
        <ArrowLeft size={18} aria-hidden="true" /> {template.name}
      </Link>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Isi undanganmu</h1>
      <p className="mb-6 mt-1 text-teks-soft">
        Pratinjaunya langsung berubah. Kamu baru perlu masuk saat ingin menyimpan.
      </p>
      <EditorBaru
        template={{ id: template.id, design: template.design, palette: template.palette }}
        signedIn={!!viewer}
        autoSave={query.simpan === "1" && !!viewer}
      />
    </div>
  );
}
