import React, { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { useFeedback } from "../../hooks/useFeedback";
import { mutate, run } from "../../lib/db";
import { formatRupiah, parsePrice } from "../../lib/format";
import { removeTemplateImage, uploadTemplateImage } from "../../lib/images";
import { supabase } from "../../lib/supabaseClient";
import { Field, SubmitButton, TemplateImage } from "../ui";

export default function TemplateForm({ template, categories, subcategories, onSaved, onClose }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    id: template?.id ?? "",
    name: template?.name ?? "",
    category: template?.category ?? "",
    subcategory: template?.subcategory ?? "",
    price: template?.price ? formatRupiah(template.price) : "",
  });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const categoryId = categories.find((c) => c.name === form.category)?.id;
  const subOptions = subcategories.filter((s) => s.category_id === categoryId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!parsePrice(form.price)) return toast("Isi harga template.", "gagal");
    if (!file && !template?.image) return toast("Pilih gambar template.", "gagal");

    setBusy(true);
    let uploaded = null;
    try {
      if (file) uploaded = await uploadTemplateImage(file);
      const row = {
        name: form.name.trim(),
        category: form.category,
        subcategory: form.subcategory,
        price: formatRupiah(form.price),
        image: uploaded || template.image,
      };
      if (template) {
        await mutate(supabase.from("templates").update(row).eq("id", template.id));
        // Gambar lama baru dihapus setelah gambar pengganti benar-benar tersimpan.
        if (uploaded) await removeTemplateImage(template.image);
      } else {
        await run(supabase.from("templates").insert([{ id: form.id.trim(), ...row }]));
      }
      toast(template ? "Template diperbarui." : "Template ditambahkan.");
      onSaved();
    } catch (err) {
      console.error("Gagal menyimpan template:", err);
      if (uploaded) await removeTemplateImage(uploaded);
      toast(
        err.code === "23505"
          ? "ID template sudah dipakai. Gunakan ID lain."
          : "Template gagal disimpan. Isianmu masih ada, coba lagi.",
        "gagal",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel mb-8 p-5 md:p-7">
      <h2 className="mb-5 text-lg">{template ? `Ubah ${template.name}` : "Template baru"}</h2>
      <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
        <Field
          label="ID template"
          hint={template ? "ID tidak bisa diubah" : "Dipakai di alamat halaman"}
        >
          <input
            name="id"
            value={form.id}
            onChange={change}
            disabled={!!template}
            className="kolom"
            required
          />
        </Field>
        <Field label="Nama template">
          <input name="name" value={form.name} onChange={change} className="kolom" required />
        </Field>
        <Field label="Kategori">
          <select
            name="category"
            value={form.category}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, category: e.target.value, subcategory: "" }))
            }
            className="kolom"
            required
          >
            <option value="">Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Subkategori (boleh kosong)">
          <select
            name="subcategory"
            value={form.subcategory}
            onChange={change}
            className="kolom"
            disabled={!subOptions.length}
          >
            <option value="">Tanpa subkategori</option>
            {subOptions.map((s) => (
              <option key={s.name}>{s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Harga">
          <input
            name="price"
            inputMode="numeric"
            placeholder="Rp 99.000"
            value={form.price}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "");
              setForm((prev) => ({ ...prev, price: digits ? formatRupiah(digits) : "" }));
            }}
            className="kolom"
            required
          />
        </Field>
        <div className="flex items-end gap-4">
          <TemplateImage
            src={previewUrl || template?.image}
            alt="Pratinjau gambar"
            className="aspect-[9/16] w-16 shrink-0 rounded-lg"
          />
          <label className="btn btn-garis btn-kecil cursor-pointer focus-within:ring-2 focus-within:ring-blue-500">
            <Upload size={18} aria-hidden="true" />
            {previewUrl || template?.image ? "Ganti gambar" : "Pilih gambar"}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0] || null)}
              className="sr-only"
            />
          </label>
        </div>
        <div className="flex justify-end gap-3 md:col-span-2">
          <button type="button" onClick={onClose} className="btn btn-garis" disabled={busy}>
            Batal
          </button>
          <SubmitButton busy={busy}>Simpan</SubmitButton>
        </div>
      </form>
    </section>
  );
}
