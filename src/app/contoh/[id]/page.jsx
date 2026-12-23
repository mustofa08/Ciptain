import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Undangan from "@/components/undangan/Undangan";
import { SAMPLE_WISHES, sampleContent } from "@/lib/contoh";
import { backdrop } from "@/lib/desain";
import { getActiveTemplate } from "@/lib/queries";

export async function generateMetadata({ params }) {
  const template = await getActiveTemplate(decodeURIComponent((await params).id));
  return { title: template ? `Contoh ${template.name}` : "Template tidak ditemukan" };
}

export default async function Page({ params }) {
  const template = await getActiveTemplate(decodeURIComponent((await params).id));
  if (!template) notFound();
  return (
    <div
      className="min-h-screen pb-[68px] [--bilah:68px]"
      style={{ background: backdrop(template.palette) }}
    >
      <main className="mx-auto max-w-[480px] shadow-[0_0_60px_rgba(0,0,0,0.12)]">
        <Undangan
          design={template.design}
          palette={template.palette}
          content={sampleContent()}
          guest={{ name: "Nama Tamu" }}
          wishes={SAMPLE_WISHES}
        />
      </main>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-white">
        <div className="mx-auto flex min-h-[68px] max-w-[480px] items-center justify-between gap-3 px-4">
          <Link href={`/template/${template.id}`} className="btn btn-garis btn-kecil">
            <ArrowLeft size={18} aria-hidden="true" /> Kembali
          </Link>
          <Link href={`/buat/${template.id}`} className="btn btn-utama btn-kecil">
            Pakai template ini
          </Link>
        </div>
      </div>
    </div>
  );
}
