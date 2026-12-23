import Link from "next/link";
import { ArrowLeft, Eye, PenLine } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import TemplateHilang from "@/components/toko/TemplateHilang";
import TombolFavorit from "@/components/toko/TombolFavorit";
import KartuPaket from "@/components/pembeli/KartuPaket";
import SampulTemplate from "@/components/undangan/SampulTemplate";
import { DESIGNS, PALETTES } from "@/lib/desain";
import { ADMIN_WA, whatsappLink } from "@/lib/orders";
import { getActiveTemplate, listActivePackages, listFavoriteIds } from "@/lib/queries";
import { getViewer } from "@/lib/session";

export async function generateMetadata({ params }) {
  const template = await getActiveTemplate(decodeURIComponent((await params).id));
  return template
    ? { title: template.name, description: template.description || undefined }
    : { title: "Template tidak ditemukan" };
}

export default async function TemplateDetail({ params }) {
  const { id } = await params;
  const [viewer, template] = await Promise.all([
    getViewer(),
    getActiveTemplate(decodeURIComponent(id)),
  ]);
  if (!template) return <TemplateHilang />;
  const [favoriteIds, packages] = await Promise.all([
    listFavoriteIds(viewer),
    listActivePackages(),
  ]);
  const question = `Halo Admin, saya mau bertanya tentang template ${template.name}.`;

  return (
    <div className="wadah py-8 md:py-12">
      <Link
        href="/shop"
        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-teks-soft hover:text-utama"
      >
        <ArrowLeft size={18} aria-hidden="true" /> Semua template
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,340px)_1fr] md:gap-14">
        <div className="hp mx-auto w-full max-w-[290px] self-start md:max-w-none">
          <SampulTemplate template={template} />
        </div>

        <div className="md:pt-6">
          <p className="text-teks-soft">
            {[template.category, template.subcategory].filter(Boolean).join(", ")}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">
            {template.name}
          </h1>
          {template.description && (
            <p className="mt-5 max-w-prose whitespace-pre-line text-teks-soft">
              {template.description}
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={`/buat/${template.id}`} className="btn btn-utama">
              <PenLine size={18} aria-hidden="true" /> Buat undangan
            </Link>
            <Link href={`/contoh/${template.id}`} className="btn btn-garis">
              <Eye size={18} aria-hidden="true" /> Lihat contoh
            </Link>
            <TombolFavorit
              viewer={viewer}
              templateId={template.id}
              initial={favoriteIds.includes(template.id)}
            />
          </div>

          <h2 className="mt-9 text-lg">Pilihan warna</h2>
          <ul className="mt-3 grid max-w-md grid-cols-3 gap-4">
            {DESIGNS[template.design].palettes.map((key) => (
              <li key={key} className="text-sm font-medium">
                <SampulTemplate
                  template={{ name: PALETTES[key].name, design: template.design, palette: key }}
                  className="mb-2 rounded-xl border"
                />
                {PALETTES[key].name}
              </li>
            ))}
          </ul>

          <h2 className="mt-9 text-lg">Caranya</h2>
          <ol className="mt-3 max-w-prose list-decimal space-y-2 pl-5 text-teks-soft">
            <li>
              Isi nama, tanggal, dan tempat acara. Pratinjaunya langsung terlihat, belum perlu
              daftar.
            </li>
            <li>
              Simpan ke akunmu, pilih paket, lalu bayar lewat WhatsApp dengan QRIS atau transfer.
            </li>
            <li>
              Setelah admin memeriksa pembayaran, undangan aktif dan siap dikirim ke tiap tamu.
            </li>
          </ol>
          <a
            href={whatsappLink(ADMIN_WA, question)}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 font-semibold text-utama hover:underline"
          >
            <FaWhatsapp size={20} aria-hidden="true" /> Tanya admin dulu
          </a>
        </div>
      </div>

      {packages.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl">Harga paket</h2>
          <p className="mt-1 text-teks-soft">
            Berlaku untuk semua template. Sekali bayar per undangan.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {packages.map((plan) => (
              <div key={plan.id} className="panel p-6">
                <KartuPaket plan={plan} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
