"use client";
import { useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { deleteTemplate } from "@/actions/admin";
import CategoryManager from "./CategoryManager";
import TemplateForm from "./TemplateForm";
import { useFeedback } from "@/components/Feedback";
import { EmptyState, PageHeader } from "@/components/ui";
import SampulTemplate from "@/components/undangan/SampulTemplate";
import { DESIGNS, PALETTES } from "@/lib/desain";
import { callAction } from "@/lib/panggil";

export default function DaftarTemplate({ templates, categories }) {
  const { toast, confirm } = useFeedback();
  // null | { type: "kategori" } | { type: "template", template? }
  const [panel, setPanel] = useState(null);

  const openPanel = (next) => {
    setPanel(next);
    window.scrollTo({ top: 0 });
  };

  const handleDelete = async (template) => {
    const agreed = await confirm({
      title: `Hapus ${template.name}?`,
      text: "Template dan gambarnya terhapus permanen. Undangan pembeli yang sudah dibuat tetap ada. Untuk menyembunyikan saja, pilih Ubah lalu matikan Tampilkan di toko.",
      action: "Hapus template",
      danger: true,
    });
    if (!agreed) return;
    const { error } = await callAction(deleteTemplate, template.id);
    if (error) return toast(error, "gagal");
    toast("Template dihapus.");
    if (panel?.template?.id === template.id) setPanel(null);
  };

  return (
    <>
      <PageHeader
        title="Template"
        text={`${templates.filter((t) => t.isActive).length} dari ${templates.length} template tampil di toko.`}
      >
        <button
          type="button"
          onClick={() => openPanel({ type: "kategori" })}
          className="btn btn-garis btn-kecil"
        >
          <Tags size={18} aria-hidden="true" /> Kategori
        </button>
        <button
          type="button"
          onClick={() => openPanel({ type: "template" })}
          className="btn btn-utama btn-kecil"
        >
          <Plus size={18} aria-hidden="true" /> Tambah template
        </button>
      </PageHeader>

      {panel?.type === "kategori" && (
        <CategoryManager categories={categories} onClose={() => setPanel(null)} />
      )}
      {panel?.type === "template" && (
        <TemplateForm
          key={panel.template?.id ?? "baru"}
          template={panel.template}
          categories={categories}
          onClose={() => setPanel(null)}
        />
      )}

      {templates.length === 0 ? (
        <EmptyState title="Belum ada template" text="Tambahkan template pertama untuk tokomu." />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {templates.map((t) => (
            <li key={t.id} className="panel flex flex-col overflow-hidden">
              <SampulTemplate template={t} className={t.isActive ? "" : "opacity-50"} />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-base font-semibold leading-snug">{t.name}</h2>
                <p className="text-sm text-teks-soft">
                  {[t.category, t.subcategory].filter(Boolean).join(", ")}
                </p>
                <p className="text-sm text-teks-soft">
                  {DESIGNS[t.design].name}, {PALETTES[t.palette].name}
                </p>
                {!t.isActive && (
                  <p className="mt-1 text-sm font-semibold text-amber-800">Disembunyikan</p>
                )}
                <div className="mt-auto flex justify-between pt-3">
                  <button
                    type="button"
                    onClick={() => openPanel({ type: "template", template: t })}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-utama hover:underline"
                  >
                    <Pencil size={16} aria-hidden="true" /> Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t)}
                    aria-label={`Hapus ${t.name}`}
                    className="btn-ikon text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
