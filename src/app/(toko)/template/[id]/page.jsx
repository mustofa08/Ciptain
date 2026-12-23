import Link from "next/link";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import TemplateHilang from "@/components/toko/TemplateHilang";
import TombolFavorit from "@/components/toko/TombolFavorit";
import { TemplateImage } from "@/components/ui";
import { displayPrice } from "@/lib/format";
import { ADMIN_WA, whatsappLink } from "@/lib/orders";
import { getActiveTemplate, listFavoriteIds } from "@/lib/queries";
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
  const favoriteIds = await listFavoriteIds(viewer);
  const question = `Halo Admin, saya mau bertanya tentang template ${template.name}.`;

  return (
    <div className="wadah py-8 md:py-12">
      <Link
        href="/shop"
        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-gray-600 hover:text-utama"
      >
        <ArrowLeft size={18} aria-hidden="true" /> Semua template
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,340px)_1fr] md:gap-14">
        <TemplateImage
          src={template.image}
          alt={template.name}
          className="mx-auto aspect-[9/16] w-full max-w-[300px] rounded-[2rem] border border-gray-100 shadow-lg md:max-w-none"
        />

        <div className="md:pt-6">
          <p className="text-gray-600">
            {[template.category, template.subcategory].filter(Boolean).join(", ")}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">{template.name}</h1>
          <p className="mt-3 text-2xl font-bold text-utama">{displayPrice(template.price)}</p>
          {template.description && (
            <p className="mt-5 max-w-prose whitespace-pre-line text-gray-600">
              {template.description}
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={`/user/order/${template.id}`} className="btn btn-utama">
              <ShoppingCart size={18} aria-hidden="true" /> Pesan template ini
            </Link>
            <TombolFavorit
              viewer={viewer}
              templateId={template.id}
              initial={favoriteIds.includes(template.id)}
            />
          </div>

          <h2 className="mt-10 text-lg">Setelah kamu memesan</h2>
          <ol className="mt-3 max-w-prose list-decimal space-y-2 pl-5 text-gray-600">
            <li>Tulis nama, tanggal, warna, atau perubahan lain di kolom catatan.</li>
            <li>Kirim detail pesanan ke admin lewat WhatsApp untuk konfirmasi pembayaran.</li>
            <li>Pantau status pesanan dari halaman akunmu.</li>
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
    </div>
  );
}
