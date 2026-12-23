"use server";
import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  categories,
  invitations,
  orderLogs,
  orders,
  packages,
  subcategories,
  templates,
  user,
} from "@/db/schema";
import { isDesign } from "@/lib/desain";
import { pgCode, run, UserError } from "@/lib/errors";
import { parsePrice, slugify } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/orders";
import { assertAdmin } from "@/lib/session";
import { removeImage, saveImage } from "@/lib/storage";
import { activeUntil, STATUS } from "@/lib/undangan";
import { oneOf, text, uuid, wholeNumber } from "@/lib/validasi";

const MAX_PRICE = 1_000_000_000;
const refresh = () => revalidatePath("/", "layout");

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
    const design = formData.get("design");
    const palette = formData.get("palette");
    if (!isDesign(design, palette)) throw new UserError("Pilih desain dan warnanya.");
    const row = {
      name: text(formData.get("name"), "Nama template", { max: 100 }),
      description: text(formData.get("description"), "Deskripsi", { max: 2000, required: false }),
      categoryId: uuid(formData.get("categoryId"), "Kategori"),
      subcategoryId: formData.get("subcategoryId")
        ? uuid(formData.get("subcategoryId"), "Subkategori")
        : null,
      design,
      palette,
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
    const uploaded = file?.size ? await saveImage("templates", file) : null;
    const dropImage = formData.get("dropImage") === "on";
    const image = uploaded ?? (dropImage ? null : (old?.image ?? null));
    try {
      await explain({ 23503: "Kategori itu sudah dihapus. Muat ulang halaman." }, () =>
        old
          ? db
              .update(templates)
              .set({ ...row, image })
              .where(eq(templates.id, old.id))
          : db.insert(templates).values({
              ...row,
              id: `${slugify(row.name) || "template"}-${randomBytes(3).toString("hex")}`,
              image,
            }),
      );
    } catch (err) {
      await removeImage(uploaded);
      throw err;
    }
    // Gambar lama baru dihapus setelah gambar pengganti benar-benar tersimpan.
    if (old?.image && old.image !== image) await removeImage(old.image);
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

/* ---------- Paket ---------- */

export async function savePackage(id, form) {
  return run(async () => {
    await assertAdmin();
    const price = parsePrice(form?.price);
    if (price <= 0 || price > MAX_PRICE) throw new UserError("Harga tidak valid.");
    const row = {
      name: text(form.name, "Nama paket", { max: 40 }),
      price,
      guestLimit: form.guestLimit
        ? wholeNumber(form.guestLimit, "Batas tamu", { min: 1, max: 100_000 })
        : null,
      photoLimit: wholeNumber(form.photoLimit, "Batas foto", { min: 0, max: 100 }),
      activeDays: wholeNumber(form.activeDays, "Lama aktif", { min: 1, max: 3650 }),
      hasGift: form.hasGift === true,
      isActive: form.isActive === true,
    };
    if (id) {
      const changed = await db
        .update(packages)
        .set(row)
        .where(eq(packages.id, uuid(id, "Paket")))
        .returning({ id: packages.id });
      if (!changed.length) throw new UserError("Paket tidak ditemukan.");
    } else await db.insert(packages).values(row);
    refresh();
  });
}

/* ---------- Pesanan ---------- */

const DECISIONS = {
  verifikasi: { from: ORDER_STATUS.PENDING, to: ORDER_STATUS.PAID },
  tolak: { from: ORDER_STATUS.PENDING, to: ORDER_STATUS.REJECTED },
  batal: { from: ORDER_STATUS.PAID, to: ORDER_STATUS.PENDING },
};

/** Status pesanan dan undangannya selalu berubah bersamaan. */
export async function decideOrder(id, decision, reason) {
  return run(async () => {
    const admin = await assertAdmin();
    const { from, to } = DECISIONS[oneOf(decision, Object.keys(DECISIONS), "Pilihan")];
    const rejectReason = decision === "tolak" ? text(reason, "Alasan", { max: 300 }) : "";
    const byId = eq(orders.id, uuid(id, "Pesanan"));

    await db.transaction(async (tx) => {
      const [found] = await tx.select().from(orders).where(byId);
      if (!found) throw new UserError("Pesanan tidak ditemukan.");
      // Undangan selalu dikunci lebih dulu, sama seperti di sisi pembeli.
      const [invitation] = found.invitationId
        ? await tx
            .select()
            .from(invitations)
            .where(eq(invitations.id, found.invitationId))
            .for("update")
        : [];
      const [order] = await tx.select().from(orders).where(byId).for("update");
      if (order.status !== from) {
        throw new UserError(`Pesanan ini sudah berstatus ${order.status}. Muat ulang halaman.`);
      }
      if (!invitation && to === ORDER_STATUS.PAID) {
        throw new UserError("Undangannya sudah dihapus pembeli, jadi tidak bisa diaktifkan.");
      }

      await tx.update(orders).set({ status: to, rejectReason }).where(byId);
      if (invitation) {
        const changes = {
          [ORDER_STATUS.PAID]: () => ({
            status: STATUS.ACTIVE,
            plan: order.plan,
            activeUntil: activeUntil(invitation.content, order.plan.activeDays),
          }),
          [ORDER_STATUS.PENDING]: () => ({ status: STATUS.PENDING, plan: null, activeUntil: null }),
          [ORDER_STATUS.REJECTED]: () => ({ status: STATUS.DRAFT }),
        }[to]();
        await tx.update(invitations).set(changes).where(eq(invitations.id, invitation.id));
      }
      await tx.insert(orderLogs).values({
        orderId: order.id,
        oldStatus: order.status,
        newStatus: to,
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
    text(id, "Pengguna");
    const photos = await db
      .select({ photos: invitations.photos })
      .from(invitations)
      .where(eq(invitations.userId, id));
    const [gone] = await db.delete(user).where(eq(user.id, id)).returning({ image: user.image });
    if (gone?.image?.startsWith("avatars/")) await removeImage(gone.image);
    if (gone) await Promise.all(photos.flatMap((row) => row.photos).map(removeImage));
    refresh();
  });
}
