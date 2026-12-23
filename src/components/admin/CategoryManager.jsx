import React, { useState } from "react";
import { Trash2, X } from "lucide-react";
import { useFeedback } from "../../hooks/useFeedback";
import { mutate, run } from "../../lib/db";
import { supabase } from "../../lib/supabaseClient";

export default function CategoryManager({
  categories,
  subcategories,
  templates,
  onChanged,
  onClose,
}) {
  const { toast, confirm } = useFeedback();
  const [newCategory, setNewCategory] = useState("");
  const [newSub, setNewSub] = useState({ name: "", category_id: "" });

  const save = async (task, done) => {
    try {
      await task();
      toast(done);
    } catch (err) {
      console.error(err);
      toast("Perubahan kategori gagal disimpan.", "gagal");
    } finally {
      onChanged();
    }
  };

  const addCategory = (e) => {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      toast("Kategori itu sudah ada.", "gagal");
      return;
    }
    save(async () => {
      await run(supabase.from("categories").insert([{ name }]));
      setNewCategory("");
    }, "Kategori ditambahkan.");
  };

  const addSubcategory = (e) => {
    e.preventDefault();
    const name = newSub.name.trim();
    if (!name) return;
    save(async () => {
      await run(supabase.from("subcategories").insert([{ name, category_id: newSub.category_id }]));
      setNewSub({ name: "", category_id: newSub.category_id });
    }, "Subkategori ditambahkan.");
  };

  const removeCategory = async (category) => {
    const used = templates.filter((t) => t.category === category.name).length;
    if (used > 0) {
      toast(`Masih dipakai ${used} template. Pindahkan dulu templatenya.`, "gagal");
      return;
    }
    const agreed = await confirm({
      title: `Hapus kategori ${category.name}?`,
      text: "Subkategori di dalamnya ikut terhapus.",
      action: "Hapus",
      danger: true,
    });
    if (!agreed) return;
    save(async () => {
      await run(supabase.from("subcategories").delete().eq("category_id", category.id));
      await mutate(supabase.from("categories").delete().eq("id", category.id));
    }, "Kategori dihapus.");
  };

  const removeSubcategory = async (category, sub) => {
    const used = templates.filter(
      (t) => t.category === category.name && t.subcategory === sub.name,
    ).length;
    if (used > 0) {
      toast(`Masih dipakai ${used} template. Pindahkan dulu templatenya.`, "gagal");
      return;
    }
    const agreed = await confirm({
      title: `Hapus subkategori ${sub.name}?`,
      action: "Hapus",
      danger: true,
    });
    if (!agreed) return;
    save(
      () =>
        mutate(
          supabase
            .from("subcategories")
            .delete()
            .eq("category_id", category.id)
            .eq("name", sub.name),
        ),
      "Subkategori dihapus.",
    );
  };

  return (
    <section className="panel mb-8 p-5 md:p-7">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg">Kategori</h2>
        <button type="button" onClick={onClose} aria-label="Tutup kategori" className="btn-ikon">
          <X size={20} />
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={addCategory} className="flex gap-3">
          <input
            aria-label="Nama kategori baru"
            placeholder="Kategori baru"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="kolom min-w-0"
            required
          />
          <button type="submit" className="btn btn-utama">
            Tambah
          </button>
        </form>

        <form onSubmit={addSubcategory} className="flex flex-col gap-3 sm:flex-row">
          <select
            aria-label="Kategori untuk subkategori"
            value={newSub.category_id}
            onChange={(e) => setNewSub((p) => ({ ...p, category_id: e.target.value }))}
            className="kolom min-w-0"
            required
          >
            <option value="">Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            aria-label="Nama subkategori baru"
            placeholder="Subkategori baru"
            value={newSub.name}
            onChange={(e) => setNewSub((p) => ({ ...p, name: e.target.value }))}
            className="kolom min-w-0"
            required
          />
          <button type="submit" className="btn btn-utama">
            Tambah
          </button>
        </form>
      </div>

      <ul className="mt-6 divide-y">
        {categories.map((c) => (
          <li key={c.id} className="flex items-start justify-between gap-3 py-3">
            <div>
              <p className="py-2 font-semibold">{c.name}</p>
              <ul className="flex flex-wrap gap-2">
                {subcategories
                  .filter((s) => s.category_id === c.id)
                  .map((s) => (
                    <li
                      key={s.name}
                      className="inline-flex items-center rounded-full bg-blue-50 pl-4 text-sm"
                    >
                      {s.name}
                      <button
                        type="button"
                        onClick={() => removeSubcategory(c, s)}
                        aria-label={`Hapus subkategori ${s.name}`}
                        className="flex h-11 w-11 items-center justify-center text-gray-500 hover:text-red-600"
                      >
                        <X size={16} />
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => removeCategory(c)}
              aria-label={`Hapus kategori ${c.name}`}
              className="btn-ikon text-red-600"
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
