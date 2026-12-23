import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { displayPrice } from "../lib/format";
import { TemplateImage } from "./ui";

export default function TemplateCard({ template, isFavorite, onFavorite }) {
  return (
    <article className="relative flex flex-col">
      <Link
        to={`/template/${template.id}`}
        className="group flex flex-1 flex-col rounded-[2rem] text-center"
      >
        <TemplateImage
          src={template.image}
          alt={template.name}
          className="aspect-[9/16] w-full rounded-[2rem] border border-gray-100 shadow-lg transition-shadow group-hover:shadow-2xl"
        />
        <h3 className="mt-3 line-clamp-2 font-semibold leading-snug group-hover:underline">
          {template.name}
        </h3>
        <p className="text-sm text-teks-soft">
          {[template.category, template.subcategory].filter(Boolean).join(", ")}
        </p>
        <p className="mt-1 font-semibold text-utama">{displayPrice(template.price)}</p>
      </Link>

      {onFavorite && (
        <button
          type="button"
          onClick={() => onFavorite(template)}
          aria-pressed={isFavorite}
          aria-label={`Favoritkan ${template.name}`}
          className="absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-md"
        >
          <Heart size={20} className={isFavorite ? "fill-red-600 text-red-600" : ""} />
        </button>
      )}

      <Link to={`/user/order/${template.id}`} className="btn btn-utama btn-kecil mt-3">
        Pesan
      </Link>
    </article>
  );
}
