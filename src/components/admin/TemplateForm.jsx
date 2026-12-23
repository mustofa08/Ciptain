"use client";
import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { saveTemplate } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import { Field, SubmitButton, TemplateImage } from "@/components/ui";
import { formatRupiah, parsePrice } from "@/lib/format";
import { callAction } from "@/lib/panggil";

const MAX_BYTES = 4 * 1024 * 1024;

export default function TemplateForm({ template, categories, onClose }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    name: template?.name ?? "",
    description: template?.description ?? "",
    categoryId: template?.categoryId ?? "",
    subcategoryId: template?.subcategoryId ?? "",
    price: template?.price ? formatRupiah(template.price) : "",
    isActive: template?.isActive ?? true,
  });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const subOptions = categories.find((c) => c.id === form.categoryId)?.subcategories ?? [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!parsePrice(form.price)) return toast("Isi harga template.", "gagal");
    if (!file && !template?.image) return toast("Pilih gambar template.", "gagal");

    const data = new FormData();
    for (const key of ["name", "description", "categoryId", "subcategoryId", "price"]) {
      data.set(key, form[key]);
    }
    if (form.isActive) data.set("isActive", "on");
    if (file) data.set("file", file);

    setBusy(true);
    const { error } = await callAction(saveTemplate, template?.id ?? null, data);
    setBusy(false);
    if (error) return toast(error, "gagal");
    toast(template ? "Template diperbarui." : "Template ditambahkan.");
    onClose();
  };

  return (
    <section className="panel mb-8 p-5 md:p-7">
      <h2 className="mb-5 text-lg">{template ? `Ubah ${template.name}` : "Template baru"}</h2>
      <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
        <Field label="Nama template">
          <input name="name" value={form.name} onChange={change} className="kolom" required />
        </Field>
        <Field label="Kategori">
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, categoryId: e.target.value, subcategoryId: "" }))
            }
            className="kolom"
            required
          >
            <option value="">Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subkategori (boleh kosong)">
          <select
            name="subcategoryId"
            value={form.subcategoryId}
            onChange={change}
            className="kolom"
            disabled={!subOptions.length}
          >
            <option value="">Tanpa subkategori</option>
            {subOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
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
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => {
                const picked = e.target.files[0];
                if (!picked) return;
                if (picked.size > MAX_BYTES) {
                  e.target.value = "";
                  toast("Ukuran gambar maksimal 4 MB.", "gagal");
                } else setFile(picked);
              }}
              className="sr-only"
            />
          </label>
        </div>
        <div className="md:col-span-2">
          <Field label="Deskripsi (boleh kosong)">
            <textarea
              name="description"
              rows="3"
              value={form.description}
              onChange={change}
              className="kolom"
            />
          </Field>
        </div>
        <label className="flex min-h-[44px] items-center gap-3 md:col-span-2">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            className="h-5 w-5"
          />
          Tampilkan di toko
        </label>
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
