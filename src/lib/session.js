import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth.js";
import { googleEnabled } from "./auth-options.js";
import { UserError } from "./errors.js";

/** Pengguna yang sedang masuk, atau null. Dibaca dari database di setiap permintaan. */
export const getViewer = cache(async () => {
  const requestHeaders = await headers();
  const result = await getAuth().api.getSession({ headers: requestHeaders });
  if (!result) return null;
  const { id, name, email, phone, image, role } = result.user;
  return {
    id,
    name,
    email,
    phone: phone ?? "",
    image: image ?? null,
    role,
    isAdmin: role === "admin",
  };
});

/** Untuk halaman: alihkan kalau belum masuk atau perannya tidak cocok. */
export async function requireRole(role, path) {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (viewer.role !== role) redirect(viewer.isAdmin ? "/admin" : "/user");
  return viewer;
}

/** Untuk server action, yang bisa dipanggil siapa saja tanpa lewat halamannya. */
export async function assertUser() {
  const viewer = await getViewer();
  if (!viewer) throw new UserError("Sesi masukmu sudah habis. Masuk lagi, lalu ulangi.");
  return viewer;
}

export async function assertAdmin() {
  const viewer = await assertUser();
  if (!viewer.isAdmin) throw new UserError("Hanya admin yang bisa melakukan ini.");
  return viewer;
}

/** "siap", "belum" (hanya di komputer lokal, sebagai pengingat), atau null kalau disembunyikan. */
export const googleStatus = () =>
  googleEnabled() ? "siap" : process.env.NODE_ENV === "development" ? "belum" : null;
