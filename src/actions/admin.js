"use server";
import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { categories, orderLogs, orders, subcategories, templates, user } from "@/db/schema";
import { pgCode, run, UserError } from "@/lib/errors";
import { parsePrice } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/orders";
import { assertAdmin } from "@/lib/session";
import { removeImage, saveImage } from "@/lib/storage";
import { oneOf, text, uuid } from "@/lib/validasi";

const MAX_PRICE = 1_000_000_000;
const refresh = () => revalidatePath("/", "layout");

const slug = (name) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);

/** Mengubah error Postgres yang memang mungkin terjadi menjadi pesan yang jelas. */
async function explain(messages, task) {
  try {
    return await task();
  } catch (err) {
    const message = messages[pgCode(err)];
    throw message ? new UserError(message) : err;
  }
}

/* ---------- Template ---------- */

export async function saveTemplate(id, formData) {
  return run(async () => {
    await assertAdmin();
    const price = parsePrice(formData.get("price"));
    if (price <= 0 || price > MAX_PRICE) throw new UserError("Harga tidak valid.");
    const row = {
      name: text(formData.get("name"), "Nama template", { max: 100 }),
      description: text(formData.get("description"), "Deskripsi", { max: 2000, required: false }),
      categoryId: uuid(formData.get("categoryId"), "Kategori"),
      subcategoryId: formData.get("subcategoryId")
        ? uuid(formData.get("subcategoryId"), "Subkategori")
        : null,
      price,
      isActive: formData.get("isActive") === "on",
      updatedAt: new Date(),
    };
    if (row.subcategoryId) {
      const [sub] = await db
        .select()
        .from(subcategories)
        .where(
          and(
            eq(subcategories.id, row.subcategoryId),
            eq(subcategories.categoryId, row.categoryId),
          ),
        );
      if (!sub) throw new UserError("Subkategori itu bukan bagian dari kategori yang dipilih.");
    }

    let old = null;
    if (id) {
      [old] = await db
        .select()
        .from(templates)
        .where(eq(templates.id, text(id, "Template")));
      if (!old) throw new UserError("Template ini sudah dihapus.");
    }
    const file = formData.get("file");
    const uploaded = !old || file?.size ? await saveImage("templates", file) : null;
    try {
      await explain({ 23503: "Kategori itu sudah dihapus. Muat ulang halaman." }, () =>
        old
          ? db
              .update(templates)
              .set(uploaded ? { ...row, image: uploaded } : row)
              .where(eq(templates.id, old.id))
          : db.insert(templates).values({
              ...row,
              id: `${slug(row.name) || "template"}-${randomBytes(3).toString("hex")}`,
              image: uploaded,
            }),
      );
    } catch (err) {
      await removeImage(uploaded);
      throw err;
    }
    // Gambar lama baru dihapus setelah gambar pengganti benar-benar tersimpan.
    if (old && uploaded) await removeImage(old.image);
    refresh();
  });
}

export async function deleteTemplate(id) {
  return run(async () => {
    await assertAdmin();
    const [gone] = await db
      .delete(templates)
      .where(eq(templates.id, text(id, "Template")))
      .returning();
    if (gone) await removeImage(gone.image);
    refresh();
  });
}

/* ---------- Kategori ---------- */

const IN_USE_MESSAGE = "Masih dipakai template. Pindahkan dulu templatenya.";
// 23001 dari Postgres 18, 23503 dari versi sebelumnya.
const IN_USE = { 23001: IN_USE_MESSAGE, 23503: IN_USE_MESSAGE };

export async function addCategory(name) {
  return run(async () => {
    await assertAdmin();
    await explain({ 23505: "Kategori itu sudah ada." }, () =>
      db.insert(categories).values({ name: text(name, "Nama kategori", { max: 50 }) }),
    );
    refresh();
  });
}

export async function addSubcategory(categoryId, name) {
  return run(async () => {
    await assertAdmin();
    await explain(
      { 23505: "Subkategori itu sudah ada.", 23503: "Kategori itu sudah dihapus." },
      () =>
        db.insert(subcategories).values({
          categoryId: uuid(categoryId, "Kategori"),
          name: text(name, "Nama subkategori", { max: 50 }),
        }),
    );
    refresh();
  });
}

export async function deleteCategory(id) {
  return run(async () => {
    await assertAdmin();
    await explain(IN_USE, () =>
      db.delete(categories).where(eq(categories.id, uuid(id, "Kategori"))),
    );
    refresh();
  });
}

export async function deleteSubcategory(id) {
  return run(async () => {
    await assertAdmin();
    await explain(IN_USE, () =>
      db.delete(subcategories).where(eq(subcategories.id, uuid(id, "Subkategori"))),
    );
    refresh();
  });
}

/* ---------- Pesanan ---------- */

export async function setOrderStatus(id, status) {
  return run(async () => {
    const admin = await assertAdmin();
    uuid(id, "Pesanan");
    oneOf(status, ORDER_STATUSES, "Status");
    await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
      if (!order) throw new UserError("Pesanan tidak ditemukan.");
      if (order.status === status) return;
      await tx.update(orders).set({ status }).where(eq(orders.id, id));
      await tx.insert(orderLogs).values({
        orderId: id,
        oldStatus: order.status,
        newStatus: status,
        changedBy: admin.name,
      });
    });
    refresh();
  });
}

/* ---------- Pengguna ---------- */

function notSelf(admin, id) {
  // Dengan ini selalu ada minimal satu admin yang tersisa.
  if (admin.id === id) throw new UserError("Kamu tidak bisa mengubah akunmu sendiri di sini.");
}

export async function setUserRole(id, role) {
  return run(async () => {
    const admin = await assertAdmin();
    notSelf(admin, id);
    oneOf(role, ["user", "admin"], "Peran");
    const changed = await db
      .update(user)
      .set({ role, updatedAt: new Date() })
      .where(eq(user.id, text(id, "Pengguna")))
      .returning({ id: user.id });
    if (!changed.length) throw new UserError("Pengguna tidak ditemukan.");
    refresh();
  });
}

export async function deleteUser(id) {
  return run(async () => {
    const admin = await assertAdmin();
    notSelf(admin, id);
    const [gone] = await db
      .delete(user)
      .where(eq(user.id, text(id, "Pengguna")))
      .returning({ image: user.image });
    if (gone?.image?.startsWith("avatars/")) await removeImage(gone.image);
    refresh();
  });
}
