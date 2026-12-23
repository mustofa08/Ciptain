"use client";
import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { addCategory, addSubcategory, deleteCategory, deleteSubcategory } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import { callAction } from "@/lib/panggil";

export default function CategoryManager({ categories, onClose }) {
  const { toast, confirm } = useFeedback();
  const [newCategory, setNewCategory] = useState("");
  const [newSub, setNewSub] = useState({ name: "", categoryId: "" });

  const save = async (done, action, ...args) => {
    const { error } = await callAction(action, ...args);
    toast(error || done, error ? "gagal" : "sukses");
    return !error;
  };

  const submitCategory = async (e) => {
    e.preventDefault();
    if (await save("Kategori ditambahkan.", addCategory, newCategory)) setNewCategory("");
  };

  const submitSubcategory = async (e) => {
    e.preventDefault();
    const { categoryId, name } = newSub;
    if (await save("Subkategori ditambahkan.", addSubcategory, categoryId, name)) {
      setNewSub({ name: "", categoryId });
    }
  };

  const removeCategory = async (category) => {
    const agreed = await confirm({
      title: `Hapus kategori ${category.name}?`,
      text: "Subkategori di dalamnya ikut terhapus.",
      action: "Hapus",
      danger: true,
    });
    if (agreed) save("Kategori dihapus.", deleteCategory, category.id);
  };

  const removeSubcategory = async (sub) => {
    const agreed = await confirm({
      title: `Hapus subkategori ${sub.name}?`,
      action: "Hapus",
      danger: true,
    });
    if (agreed) save("Subkategori dihapus.", deleteSubcategory, sub.id);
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
        <form onSubmit={submitCategory} className="flex gap-3">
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

        <form onSubmit={submitSubcategory} className="flex flex-col gap-3 sm:flex-row">
          <select
            aria-label="Kategori untuk subkategori"
            value={newSub.categoryId}
            onChange={(e) => setNewSub((p) => ({ ...p, categoryId: e.target.value }))}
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
                {c.subcategories.map((s) => (
                  <li
                    key={s.id}
                    className="inline-flex items-center rounded-full bg-utama-muda pl-4 text-sm"
                  >
                    {s.name}
                    <button
                      type="button"
                      onClick={() => removeSubcategory(s)}
                      aria-label={`Hapus subkategori ${s.name}`}
                      className="flex h-11 w-11 items-center justify-center text-teks-soft hover:text-red-600"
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
