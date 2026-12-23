"use client";
import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { saveTemplate } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import { Field, SubmitButton } from "@/components/ui";
import SampulTemplate from "@/components/undangan/SampulTemplate";
import { DESIGNS, PALETTES } from "@/lib/desain";
import { callAction } from "@/lib/panggil";

const MAX_BYTES = 4 * 1024 * 1024;

export default function TemplateForm({ template, categories, onClose }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    name: template?.name ?? "",
    description: template?.description ?? "",
    categoryId: template?.categoryId ?? "",
    subcategoryId: template?.subcategoryId ?? "",
    design: template?.design ?? "melati",
    palette: template?.palette ?? "sage",
    isActive: template?.isActive ?? true,
  });
  const [file, setFile] = useState(null);
  const [dropImage, setDropImage] = useState(false);
  const [busy, setBusy] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const image = previewUrl || (dropImage ? null : template?.image);

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const subOptions = categories.find((c) => c.id === form.categoryId)?.subcategories ?? [];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    for (const key of ["name", "description", "categoryId", "subcategoryId", "design", "palette"]) {
      data.set(key, form[key]);
    }
    if (form.isActive) data.set("isActive", "on");
    if (file) data.set("file", file);
    else if (dropImage) data.set("dropImage", "on");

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
        <Field label="Desain">
          <select
            name="design"
            value={form.design}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                design: e.target.value,
                palette: DESIGNS[e.target.value].palettes[0],
              }))
            }
            className="kolom"
          >
            {Object.entries(DESIGNS).map(([key, d]) => (
              <option key={key} value={key}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Warna awal">
          <select name="palette" value={form.palette} onChange={change} className="kolom">
            {DESIGNS[form.design].palettes.map((key) => (
              <option key={key} value={key}>
                {PALETTES[key].name}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-20 shrink-0">
            <SampulTemplate
              template={{ name: "pratinjau", design: form.design, palette: form.palette, image }}
              className="rounded-lg"
            />
          </div>
          <label className="btn btn-garis btn-kecil cursor-pointer focus-within:ring-2 focus-within:ring-blue-500">
            <Upload size={18} aria-hidden="true" />
            {image ? "Ganti gambar" : "Pakai gambar sendiri"}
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
          {image && (
            <button
              type="button"
              className="btn btn-garis btn-kecil"
              onClick={() => {
                setFile(null);
                setDropImage(true);
              }}
            >
              Pakai sampul bawaan
            </button>
          )}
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
