"use client";
import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, Heart, Search } from "lucide-react";
import TemplateCard from "@/components/toko/TemplateCard";
import { useFavorites } from "@/components/toko/useFavorites";
import { EmptyState } from "@/components/ui";
import { formatRupiah } from "@/lib/format";

const ALL = "Semua";

export default function Katalog({
  viewer,
  templates,
  categories,
  startPrice,
  favoriteIds: initialIds,
}) {
  const { favoriteIds, toggleFavorite } = useFavorites(viewer, initialIds);

  // Filter disimpan di alamat halaman, jadi tetap ada saat menekan tombol kembali.
  const params = useSearchParams();
  const pathname = usePathname();
  const search = params.get("cari") || "";
  const category = params.get("kategori") || ALL;
  const subcategory = params.get("sub") || ALL;
  const canFavorite = !!viewer && !viewer.isAdmin;
  const onlySaved = canFavorite && params.get("tersimpan") === "1";

  const showParams = (next) => {
    const query = next.toString();
    // Next.js mengikuti history ini tanpa memuat ulang halaman dari server.
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  const setFilter = (changes) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value && value !== ALL) next.set(key, value);
      else next.delete(key);
    }
    showParams(next);
  };

  const subcategories =
    categories.find((c) => c.name === category)?.subcategories.map((s) => s.name) || [];

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    // Tersimpan adalah daftar sendiri, jadi tidak ikut disaring jenis acara.
    if (onlySaved) return templates.filter((t) => favoriteIds.has(t.id));
    return templates.filter(
      (t) =>
        (category === ALL || t.category === category) &&
        (subcategory === ALL || t.subcategory === subcategory) &&
        [t.name, t.category, t.subcategory].join(" ").toLowerCase().includes(query),
    );
  }, [templates, search, category, subcategory, onlySaved, favoriteIds]);

  const isFiltered = !!search || category !== ALL || subcategory !== ALL;
  const savedCount = templates.filter((t) => favoriteIds.has(t.id)).length;

  return (
    <div className="wadah py-10 md:py-14">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {onlySaved ? "Template tersimpan" : "Template undangan"}
        </h1>
        {canFavorite && savedCount > 0 && !onlySaved && (
          <button
            type="button"
            className="btn btn-garis btn-kecil shrink-0"
            onClick={() => showParams(new URLSearchParams({ tersimpan: "1" }))}
          >
            <Heart size={18} className="fill-red-600 text-red-600" aria-hidden="true" />
            Tersimpan ({savedCount})
          </button>
        )}
      </div>
      <p className="mt-2 max-w-2xl text-teks-soft md:text-lg">
        {onlySaved
          ? "Template yang kamu tandai dengan hati. Tekan hatinya lagi untuk menghapus dari daftar ini."
          : "Isi datamu dan lihat pratinjaunya tanpa perlu daftar."}
        {!onlySaved &&
          startPrice &&
          ` Harga mulai ${formatRupiah(startPrice)} per undangan, desain apa pun.`}
      </p>

      {onlySaved ? (
        <button
          type="button"
          className="btn btn-garis btn-kecil mb-10 mt-6"
          onClick={() => showParams(new URLSearchParams())}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Semua template
        </button>
      ) : (
        <div className="mb-10 mt-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative w-full md:max-w-sm">
              <Search
                size={18}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-teks-soft"
              />
              <input
                type="search"
                aria-label="Cari template"
                placeholder="Cari template..."
                value={search}
                onChange={(e) => setFilter({ cari: e.target.value })}
                className="kolom rounded-full pl-11"
              />
            </div>
            <div role="group" aria-label="Jenis acara" className="flex flex-wrap gap-2">
              {[ALL, ...categories.map((c) => c.name)].map((name) => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  aria-pressed={category === name}
                  onClick={() => setFilter({ kategori: name, sub: null })}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {subcategories.length > 0 && (
            <div
              role="group"
              aria-label="Subkategori"
              className="mt-4 flex flex-wrap gap-2 border-t pt-4"
            >
              {[ALL, ...subcategories].map((name) => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  aria-pressed={subcategory === name}
                  onClick={() => setFilter({ sub: name })}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {shown.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4">
          {shown.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isFavorite={favoriteIds.has(template.id)}
              onFavorite={() => toggleFavorite(template.id)}
            />
          ))}
        </div>
      ) : onlySaved ? (
        <EmptyState
          title="Belum ada yang tersimpan"
          text="Tekan tanda hati di template yang kamu suka."
        />
      ) : isFiltered ? (
        <EmptyState
          title="Tidak ada template yang cocok"
          text="Coba kata kunci lain atau hapus filternya."
        >
          <button
            type="button"
            className="btn btn-utama"
            onClick={() => showParams(new URLSearchParams())}
          >
            Tampilkan semua
          </button>
        </EmptyState>
      ) : (
        <EmptyState title="Belum ada template" text="Template baru akan muncul di sini." />
      )}
    </div>
  );
}
