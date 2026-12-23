"use client";
import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Heart, Search } from "lucide-react";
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
  const onlyFavorites = canFavorite && params.get("favorit") === "1";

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
    return templates.filter(
      (t) =>
        (!onlyFavorites || favoriteIds.has(t.id)) &&
        (category === ALL || t.category === category) &&
        (subcategory === ALL || t.subcategory === subcategory) &&
        [t.name, t.category, t.subcategory].join(" ").toLowerCase().includes(query),
    );
  }, [templates, search, category, subcategory, onlyFavorites, favoriteIds]);

  const isFiltered = !!search || category !== ALL || subcategory !== ALL || onlyFavorites;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
          Jelajahi Template{" "}
          <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
            Ciptain
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-gray-600 md:text-lg">
          Isi datamu dan lihat pratinjaunya tanpa perlu daftar.
          {startPrice && ` Harga mulai ${formatRupiah(startPrice)} per undangan, desain apa pun.`}
        </p>
      </div>

      <div className="mb-10 rounded-2xl border border-white/40 bg-white/80 p-4 shadow-lg sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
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
          <div role="group" aria-label="Kategori" className="flex flex-wrap gap-2">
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
            {canFavorite && (
              <button
                type="button"
                className="chip inline-flex items-center gap-2"
                aria-pressed={onlyFavorites}
                onClick={() => setFilter({ favorit: onlyFavorites ? null : "1" })}
              >
                <Heart size={16} aria-hidden="true" /> Favorit ({favoriteIds.size})
              </button>
            )}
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

      {shown.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5">
          {shown.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isFavorite={favoriteIds.has(template.id)}
              onFavorite={() => toggleFavorite(template.id)}
            />
          ))}
        </div>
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
