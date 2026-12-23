"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { db } from "@/db";
import { user } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { run, UserError } from "@/lib/errors";
import { normalizePhone } from "@/lib/format";
import { getSignInMethods } from "@/lib/queries";
import { assertUser } from "@/lib/session";
import { removeImage, saveImage } from "@/lib/storage";
import { text } from "@/lib/validasi";

const update = (id, changes) =>
  db
    .update(user)
    .set({ ...changes, updatedAt: new Date() })
    .where(eq(user.id, id));

export async function updateProfile({ name, phone }) {
  return run(async () => {
    const viewer = await assertUser();
    const cleanPhone = phone?.trim() ? normalizePhone(phone) : null;
    if (phone?.trim() && !cleanPhone) {
      throw new UserError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    }
    await update(viewer.id, { name: text(name, "Nama", { max: 100 }), phone: cleanPhone });
    revalidatePath("/", "layout");
  });
}

export async function updateAvatar(formData) {
  return run(async () => {
    const viewer = await assertUser();
    const key = await saveImage("avatars", formData.get("file"));
    await update(viewer.id, { image: key });
    await removeImage(viewer.image?.startsWith("avatars/") ? viewer.image : null);
    revalidatePath("/", "layout");
  });
}

/** Untuk akun yang selama ini hanya masuk lewat Google. */
export async function createPassword(password) {
  return run(async () => {
    const viewer = await assertUser();
    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      throw new UserError("Password harus 8 sampai 128 karakter.");
    }
    if ((await getSignInMethods(viewer.id)).hasPassword) {
      throw new UserError("Akun ini sudah punya password. Muat ulang halaman.");
    }
    await getAuth().api.setPassword({
      body: { newPassword: password },
      headers: await headers(),
    });
  });
}
