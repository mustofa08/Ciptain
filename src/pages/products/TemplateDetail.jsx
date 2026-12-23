import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingCart } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { EmptyState, LoadError, Loading, TemplateImage } from "../../components/ui";
import { useFavorites } from "../../hooks/useFavorites";
import { useTemplate } from "../../hooks/useTemplate";
import { displayPrice } from "../../lib/format";
import { ADMIN_WA, whatsappLink } from "../../lib/orders";

export default function TemplateDetail() {
  const { id } = useParams();
  const { template, loading, error, reload } = useTemplate(id);
  const { favoriteIds, toggleFavorite } = useFavorites();

  if (loading) return <Loading text="Memuat template..." />;
  if (error || !template) {
    return (
      <div className="wadah py-16">
        {error ? (
          <LoadError text="Template gagal dimuat" onRetry={reload} />
        ) : (
          <EmptyState title="Template tidak ditemukan" text="Mungkin sudah tidak dijual lagi.">
            <Link to="/shop" className="btn btn-utama">
              Lihat template lain
            </Link>
          </EmptyState>
        )}
      </div>
    );
  }

  const isFavorite = favoriteIds.has(template.id);
  const question = `Halo Admin, saya mau bertanya tentang template ${template.name}.`;

  return (
    <div className="wadah py-8 md:py-12">
      <Link
        to="/shop"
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
            <Link to={`/user/order/${template.id}`} className="btn btn-utama">
              <ShoppingCart size={18} aria-hidden="true" /> Pesan template ini
            </Link>
            <button
              type="button"
              className="btn btn-garis"
              aria-pressed={isFavorite}
              onClick={() => toggleFavorite(template)}
            >
              <Heart
                size={18}
                className={isFavorite ? "fill-red-500 text-red-500" : ""}
                aria-hidden="true"
              />
              {isFavorite ? "Tersimpan di favorit" : "Simpan ke favorit"}
            </button>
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
