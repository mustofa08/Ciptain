import Link from "next/link";
import { Heart } from "lucide-react";
import SampulTemplate from "@/components/undangan/SampulTemplate";

export default function TemplateCard({ template, isFavorite, onFavorite }) {
  return (
    <article className="muncul relative flex flex-col">
      <Link href={`/template/${template.id}`} className="group flex flex-1 flex-col rounded-[24px]">
        <SampulTemplate
          template={template}
          className="rounded-[24px] border transition-shadow group-hover:shadow-[0_18px_36px_-18px_rgba(11,42,69,0.45)]"
        />
        <h3 className="mt-4 line-clamp-2 text-lg font-bold leading-snug group-hover:underline">
          {template.name}
        </h3>
        <p className="text-sm text-teks-soft">
          {[template.category, template.subcategory].filter(Boolean).join(", ")}
        </p>
      </Link>

      {onFavorite && (
        <button
          type="button"
          onClick={() => onFavorite(template)}
          aria-pressed={isFavorite}
          aria-label={`Favoritkan ${template.name}`}
          className="absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-teks-soft shadow"
        >
          <Heart size={20} className={isFavorite ? "fill-red-600 text-red-600" : ""} />
        </button>
      )}

      <Link href={`/buat/${template.id}`} className="btn btn-utama btn-kecil mt-3">
        Buat undangan
      </Link>
    </article>
  );
}
