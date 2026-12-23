"use client";
import { useState } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { addPhoto, changePhoto } from "@/actions/undangan";
import { useFeedback } from "@/components/Feedback";
import { imageUrl } from "@/components/ui";
import { callAction } from "@/lib/panggil";

const MAX_SIDE = 1600;

/** Mengecilkan foto di HP pembeli. Lokasi yang tersimpan di foto juga ikut hilang. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return new File([blob], "foto.jpg", { type: "image/jpeg" });
}

export default function FotoUndangan({ id, photos, onChange }) {
  const { toast, confirm } = useFeedback();
  const [progress, setProgress] = useState(null);

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    for (const [i, file] of files.entries()) {
      setProgress(`Mengunggah foto ${i + 1} dari ${files.length}`);
      let small;
      try {
        small = await shrink(file);
      } catch {
        toast(`${file.name} tidak bisa dibaca. Pakai foto JPG atau PNG.`, "gagal");
        continue;
      }
      const data = new FormData();
      data.set("file", small);
      const result = await callAction(addPhoto, id, data);
      if (result.error) {
        toast(result.error, "gagal");
        break;
      }
      onChange(result.data);
    }
    setProgress(null);
  };

  const change = async (key, action) => {
    if (
      action === "hapus" &&
      !(await confirm({ title: "Hapus foto ini?", action: "Hapus foto", danger: true }))
    )
      return;
    const { data, error } = await callAction(changePhoto, id, key, action);
    if (error) toast(error, "gagal");
    else onChange(data);
  };

  return (
    <>
      <p className="text-sm text-gray-600">
        Foto pertama menjadi foto sampul, sisanya masuk galeri. Foto langsung tersimpan.
      </p>
      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((key, i) => (
            <li key={key} className="overflow-hidden rounded-xl border">
              <img
                src={imageUrl(key)}
                alt={`Foto ${i + 1}`}
                className="aspect-[3/4] w-full object-cover"
              />
              <div className="flex items-center justify-between px-1">
                {i === 0 ? (
                  <span className="pl-2 text-sm font-semibold">Sampul</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => change(key, "sampul")}
                    aria-label={`Jadikan foto ${i + 1} sampul`}
                    title="Jadikan sampul"
                    className="btn-ikon text-utama"
                  >
                    <Star size={18} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => change(key, "hapus")}
                  aria-label={`Hapus foto ${i + 1}`}
                  className="btn-ikon text-red-600"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label
        className={`btn btn-garis cursor-pointer focus-within:ring-2 focus-within:ring-blue-500 ${progress ? "pointer-events-none opacity-60" : ""}`}
      >
        {progress ? (
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
        ) : (
          <ImagePlus size={18} aria-hidden="true" />
        )}
        <span role="status">{progress ?? "Tambah foto"}</span>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={!!progress}
          onChange={upload}
          className="sr-only"
        />
      </label>
    </>
  );
}
