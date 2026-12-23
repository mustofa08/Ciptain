"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { favorites, orders } from "@/db/schema";
import { run, UserError } from "@/lib/errors";
import { normalizePhone } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/orders";
import { getActiveTemplate } from "@/lib/queries";
import { assertUser } from "@/lib/session";
import { oneOf, text } from "@/lib/validasi";

export async function setFavorite(templateId, wanted) {
  return run(async () => {
    const viewer = await assertUser();
    if (viewer.isAdmin) throw new UserError("Favorit hanya untuk akun pembeli.");
    const id = text(templateId, "Template");
    if (wanted) {
      if (!(await getActiveTemplate(id))) throw new UserError("Template ini sudah tidak dijual.");
      await db
        .insert(favorites)
        .values({ userId: viewer.id, templateId: id })
        .onConflictDoNothing();
    } else {
      await db
        .delete(favorites)
        .where(and(eq(favorites.userId, viewer.id), eq(favorites.templateId, id)));
    }
  });
}

export async function createOrder(templateId, form) {
  return run(async () => {
    const viewer = await assertUser();
    if (viewer.isAdmin) throw new UserError("Pesanan hanya untuk akun pembeli.");
    const phone = normalizePhone(form?.phone);
    if (!phone) throw new UserError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    const email = text(form.email, "Email");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new UserError("Alamat email tidak valid.");

    // Nama dan harga selalu dari database, bukan dari browser pembeli.
    const template = await getActiveTemplate(text(templateId, "Template"));
    if (!template) throw new UserError("Template ini sudah tidak dijual.");

    const [order] = await db
      .insert(orders)
      .values({
        userId: viewer.id,
        templateId: template.id,
        templateName: template.name,
        price: template.price,
        customerName: text(form.name, "Nama lengkap", { max: 100 }),
        customerEmail: email,
        customerPhone: phone,
        note: text(form.note, "Catatan", { max: 2000, required: false }),
        paymentMethod: oneOf(form.payment, PAYMENT_METHODS, "Metode pembayaran"),
      })
      .returning();
    revalidatePath("/user");
    return order;
  });
}
