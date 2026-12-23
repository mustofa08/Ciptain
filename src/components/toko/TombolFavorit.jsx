"use client";
import { Heart } from "lucide-react";
import { useFavorites } from "./useFavorites";

export default function TombolFavorit({ viewer, templateId, initial }) {
  const { favoriteIds, toggleFavorite } = useFavorites(viewer, initial ? [templateId] : []);
  const isFavorite = favoriteIds.has(templateId);
  return (
    <button
      type="button"
      className="btn btn-garis"
      aria-pressed={isFavorite}
      onClick={() => toggleFavorite(templateId)}
    >
      <Heart
        size={18}
        className={isFavorite ? "fill-red-500 text-red-500" : ""}
        aria-hidden="true"
      />
      {isFavorite ? "Tersimpan di favorit" : "Simpan ke favorit"}
    </button>
  );
}
