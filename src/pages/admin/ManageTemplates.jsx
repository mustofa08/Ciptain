import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import CategoryManager from "../../components/admin/CategoryManager";
import TemplateForm from "../../components/admin/TemplateForm";
import { EmptyState, LoadError, Loading, PageHeader, TemplateImage } from "../../components/ui";
import { useFeedback } from "../../hooks/useFeedback";
import { useTemplates } from "../../hooks/useTemplates";
import { mutate, run } from "../../lib/db";
import { displayPrice } from "../../lib/format";
import { removeTemplateImage } from "../../lib/images";
import { supabase } from "../../lib/supabaseClient";

export default function ManageTemplates() {
  const { toast, confirm } = useFeedback();
  const { templates, loading, error, reload } = useTemplates();
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  // null | { type: "kategori" } | { type: "template", template? }
  const [panel, setPanel] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const [cats, subs] = await Promise.all([
        run(supabase.from("categories").select("*").order("name")),
        run(supabase.from("subcategories").select("*").order("name")),
      ]);
      setCategories(cats);
      setSubcategories(subs);
    } catch (err) {
      console.error("Gagal memuat kategori:", err);
      toast("Kategori gagal dimuat.", "gagal");
    }
  }, [toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openPanel = (next) => {
    setPanel(next);
    window.scrollTo({ top: 0 });
  };

  const handleDelete = async (template) => {
    const agreed = await confirm({
      title: `Hapus ${template.name}?`,
      text: "Template dan gambarnya terhapus permanen dari toko.",
      action: "Hapus template",
      danger: true,
    });
    if (!agreed) return;
    try {
      await mutate(supabase.from("templates").delete().eq("id", template.id));
      await removeTemplateImage(template.image);
      toast("Template dihapus.");
      if (panel?.template?.id === template.id) setPanel(null);
      reload();
    } catch (err) {
      console.error("Gagal menghapus template:", err);
      toast(
        err.code === "23503"
          ? "Template ini sudah punya pesanan atau favorit, jadi tidak bisa dihapus."
          : "Template gagal dihapus.",
        "gagal",
      );
    }
  };

  return (
    <>
      <PageHeader title="Template" text={`${templates.length} template di toko.`}>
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
        <CategoryManager
          categories={categories}
          subcategories={subcategories}
          templates={templates}
          onChanged={loadCategories}
          onClose={() => setPanel(null)}
        />
      )}
      {panel?.type === "template" && (
        <TemplateForm
          key={panel.template?.id ?? "baru"}
          template={panel.template}
          categories={categories}
          subcategories={subcategories}
          onSaved={() => {
            setPanel(null);
            reload();
          }}
          onClose={() => setPanel(null)}
        />
      )}

      {error ? (
        <LoadError text="Template gagal dimuat" onRetry={reload} />
      ) : loading && templates.length === 0 ? (
        <Loading text="Memuat template..." />
      ) : templates.length === 0 ? (
        <EmptyState title="Belum ada template" text="Tambahkan template pertama untuk tokomu." />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {templates.map((t) => (
            <li key={t.id} className="panel flex flex-col overflow-hidden">
              <TemplateImage src={t.image} alt={t.name} className="aspect-[4/5] w-full" />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-base font-semibold leading-snug">{t.name}</h2>
                <p className="text-sm text-gray-600">
                  {[t.category, t.subcategory].filter(Boolean).join(", ")}
                </p>
                <p className="mt-1 font-semibold text-utama">{displayPrice(t.price)}</p>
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
