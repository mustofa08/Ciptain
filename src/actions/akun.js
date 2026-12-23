"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { user } from "@/db/schema";
import { run, UserError } from "@/lib/errors";
import { normalizePhone } from "@/lib/format";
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
