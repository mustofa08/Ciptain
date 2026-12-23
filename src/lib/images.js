import { supabase } from "./supabaseClient";

const BUCKET = "templates";

export function getImageUrl(path) {
  if (!path) return null;
  if (/^(https?:\/\/|blob:)/.test(path)) return path;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Nama file di storage, atau null kalau gambarnya bukan dari storage kita. */
function getStoragePath(image) {
  if (!image) return null;
  if (!/^https?:\/\//.test(image)) return image;
  const marker = `/object/public/${BUCKET}/`;
  const index = image.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(image.slice(index + marker.length).split("?")[0]);
}

export function safeFileName(name) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
}

export async function uploadTemplateImage(file) {
  const path = `${Date.now()}-${safeFileName(file.name)}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw error;
  return getImageUrl(path);
}

/** Kegagalan di sini hanya menyisakan file, jadi tidak menggagalkan proses. */
export async function removeTemplateImage(image) {
  const path = getStoragePath(image);
  if (!path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.warn("Gambar lama tidak terhapus:", error.message);
}
