import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Heart, Search } from "lucide-react";
import TemplateCard from "../components/TemplateCard";
import { EmptyState, LoadError, Loading } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useFavorites } from "../hooks/useFavorites";
import { useTemplates } from "../hooks/useTemplates";
import { supabase } from "../lib/supabaseClient";

const ALL = "Semua";

export default function Shop() {
  const { user, isAdmin } = useAuth();
  const { templates, loading, error, reload } = useTemplates();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [categories, setCategories] = useState([]);

  // Filter disimpan di alamat halaman, jadi tetap ada saat menekan tombol kembali.
  const [params, setParams] = useSearchParams();
  const search = params.get("cari") || "";
  const category = params.get("kategori") || ALL;
  const subcategory = params.get("sub") || ALL;
  const canFavorite = !!user && !isAdmin;
  const onlyFavorites = canFavorite && params.get("favorit") === "1";

  const setFilter = (changes) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value && value !== ALL) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );

  useEffect(() => {
    let active = true;
    supabase
      .from("categories")
      .select("id, name, subcategories(name)")
      .order("name")
      .then(async ({ data, error: joinError }) => {
        if (!joinError) return data;
        // Cadangan kalau tabelnya belum dihubungkan dengan foreign key.
        const [cats, subs] = await Promise.all([
          supabase.from("categories").select("id, name").order("name"),
          supabase.from("subcategories").select("name, category_id"),
        ]);
        return (cats.data || []).map((c) => ({
          ...c,
          subcategories: (subs.data || []).filter((s) => s.category_id === c.id),
        }));
      })
      .then((rows) => active && setCategories(rows || []));
    return () => {
      active = false;
    };
  }, []);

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
          Pilih desain undangan atau portofolio, lalu pesan dan sesuaikan isinya.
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

      {loading ? (
        <Loading text="Memuat template..." />
      ) : error ? (
        <LoadError text="Template gagal dimuat" onRetry={reload} />
      ) : shown.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5">
          {shown.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isFavorite={favoriteIds.has(template.id)}
              onFavorite={toggleFavorite}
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
            onClick={() => setParams({}, { replace: true })}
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
