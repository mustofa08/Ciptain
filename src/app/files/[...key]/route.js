import { readImage } from "@/lib/storage";

export async function GET(_request, { params }) {
  const { key } = await params;
  const image = await readImage(key.join("/"));
  if (!image) return new Response("Gambar tidak ditemukan", { status: 404 });
  return new Response(image.body, {
    headers: {
      "Content-Type": image.type,
      // Nama file tidak pernah dipakai ulang, jadi aman disimpan lama di browser.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
