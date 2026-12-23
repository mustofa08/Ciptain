"use server";
import { and, count, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { guests, invitations, orderLogs, orders, packages, user } from "@/db/schema";
import { randomCode } from "@/lib/acak";
import { isDesign } from "@/lib/desain";
import { pgCode, run, UserError } from "@/lib/errors";
import { normalizePhone, slugify } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/orders";
import { getActiveTemplate } from "@/lib/queries";
import { assertUser } from "@/lib/session";
import { removeImage, saveImage } from "@/lib/storage";
import {
  activeUntil,
  ATTENDANCE,
  cleanContent,
  coupleName,
  MAX_GUESTS_PER_PASTE,
  missingFields,
  parseGuests,
  planProblems,
  shownStatus,
  STATUS,
} from "@/lib/undangan";
import { oneOf, text, uuid, wholeNumber } from "@/lib/validasi";

const MAX_INVITATIONS = 20;
const MAX_PHOTOS = 40;
const MAX_GUESTS = 10_000;

const refresh = () => revalidatePath("/user", "layout");

async function assertBuyer() {
  const viewer = await assertUser();
  if (viewer.isAdmin) throw new UserError("Undangan hanya bisa dibuat dari akun pembeli.");
  return viewer;
}

/** Mengunci undangan milik pengguna ini, supaya dua perubahan tidak saling menimpa. */
async function lockOwn(tx, id, viewer) {
  const [row] = await tx
    .select()
    .from(invitations)
    .where(and(eq(invitations.id, uuid(id, "Undangan")), eq(invitations.userId, viewer.id)))
    .for("update");
  if (!row) throw new UserError("Undangan tidak ditemukan.");
  return row;
}

const openOrder = async (tx, invitationId) =>
  (
    await tx
      .select()
      .from(orders)
      .where(and(eq(orders.invitationId, invitationId), eq(orders.status, ORDER_STATUS.PENDING)))
  )[0] ?? null;

const countGuests = async (tx, invitationId) =>
  (await tx.select({ n: count() }).from(guests).where(eq(guests.invitationId, invitationId)))[0].n;

const joinProblems = (list) => `${list.join(". ")}.`;

function assertNotEnded(invitation) {
  if (shownStatus(invitation) === STATUS.ENDED) {
    throw new UserError("Masa aktif undangan ini sudah berakhir, jadi tidak bisa diubah lagi.");
  }
}

/* ---------- Isi undangan ---------- */

export async function saveInvitation(id, templateId, form) {
  return run(async () => {
    const viewer = await assertBuyer();
    const design = form?.design;
    const palette = form?.palette;
    if (!isDesign(design, palette)) throw new UserError("Pilih desain dan warnanya.");
    const content = cleanContent(form.content);
    const row = { design, palette, content, updatedAt: new Date() };

    if (!id) {
      const template = await getActiveTemplate(text(templateId, "Template"));
      if (!template) throw new UserError("Template ini sudah tidak dijual.");
      const [{ n }] = await db
        .select({ n: count() })
        .from(invitations)
        .where(eq(invitations.userId, viewer.id));
      if (n >= MAX_INVITATIONS) {
        throw new UserError(`Maksimal ${MAX_INVITATIONS} undangan. Hapus yang tidak dipakai dulu.`);
      }
      const name = slugify(`${content.bride.nick} ${content.groom.nick}`) || "undangan";
      const [created] = await db
        .insert(invitations)
        .values({
          ...row,
          userId: viewer.id,
          templateId: template.id,
          slug: `${name}-${randomCode(6)}`,
        })
        .returning({ id: invitations.id });
      refresh();
      return created.id;
    }

    await db.transaction(async (tx) => {
      const old = await lockOwn(tx, id, viewer);
      assertNotEnded(old);
      if (old.status !== STATUS.DRAFT) {
        const missing = missingFields(content);
        if (missing.length) throw new UserError(`Masih kosong: ${missing.join(", ")}.`);
        const plan = old.plan ?? (await openOrder(tx, id))?.plan;
        const problems = plan ? planProblems(plan, { content, photos: old.photos }) : [];
        if (problems.length) {
          throw new UserError(`Belum sesuai paket ${plan.name}. ${joinProblems(problems)}`);
        }
      }
      await tx
        .update(invitations)
        .set(old.plan ? { ...row, activeUntil: activeUntil(content, old.plan.activeDays) } : row)
        .where(eq(invitations.id, id));
    });
    refresh();
    return id;
  });
}

export async function deleteInvitation(id) {
  return run(async () => {
    const viewer = await assertBuyer();
    const photos = await db.transaction(async (tx) => {
      const old = await lockOwn(tx, id, viewer);
      await cancelOpenOrder(tx, id, viewer);
      await tx.delete(invitations).where(eq(invitations.id, id));
      return old.photos;
    });
    await Promise.all(photos.map(removeImage));
    refresh();
  });
}

/* ---------- Foto ---------- */

export async function addPhoto(id, formData) {
  return run(async () => {
    const viewer = await assertBuyer();
    const check = async (tx) => {
      const old = await lockOwn(tx, id, viewer);
      assertNotEnded(old);
      const plan = old.plan ?? (await openOrder(tx, id))?.plan;
      const limit = plan?.photoLimit ?? MAX_PHOTOS;
      if (old.photos.length >= limit) throw new UserError(`Maksimal ${limit} foto.`);
      return old.photos;
    };
    // Dicek sebelum menyimpan file, lalu sekali lagi saat dicatat.
    await db.transaction(check);
    const key = await saveImage("undangan", formData.get("file"));
    try {
      const photos = await db.transaction(async (tx) => {
        const next = [...(await check(tx)), key];
        await tx.update(invitations).set({ photos: next }).where(eq(invitations.id, id));
        return next;
      });
      refresh();
      return photos;
    } catch (err) {
      await removeImage(key);
      throw err;
    }
  });
}

/** action: "sampul" memindahkan foto ke urutan pertama, "hapus" menghapusnya. */
export async function changePhoto(id, key, action) {
  return run(async () => {
    const viewer = await assertBuyer();
    oneOf(action, ["sampul", "hapus"], "Pilihan");
    const photos = await db.transaction(async (tx) => {
      const old = await lockOwn(tx, id, viewer);
      assertNotEnded(old);
      if (!old.photos.includes(key)) throw new UserError("Foto itu sudah dihapus.");
      const rest = old.photos.filter((p) => p !== key);
      const next = action === "sampul" ? [key, ...rest] : rest;
      await tx.update(invitations).set({ photos: next }).where(eq(invitations.id, id));
      return next;
    });
    if (action === "hapus") await removeImage(key);
    refresh();
    return photos;
  });
}

/* ---------- Pesanan ---------- */

export async function createOrder(id, form) {
  return run(async () => {
    const viewer = await assertBuyer();
    const phone = normalizePhone(form?.phone);
    if (!phone) throw new UserError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    const [plan] = await db
      .select()
      .from(packages)
      .where(and(eq(packages.id, uuid(form.packageId, "Paket")), eq(packages.isActive, true)));
    if (!plan) throw new UserError("Paket ini sudah tidak dijual. Muat ulang halaman.");
    // Harga yang dilihat pembeli harus sama dengan harga saat ini.
    if (form.price !== plan.price) {
      throw new UserError("Harga paket ini baru saja berubah. Muat ulang halaman.");
    }

    try {
      await db.transaction(async (tx) => {
        const invitation = await lockOwn(tx, id, viewer);
        if (invitation.status !== STATUS.DRAFT) {
          throw new UserError("Undangan ini sudah punya pesanan. Muat ulang halaman.");
        }
        const { content, photos } = invitation;
        const missing = missingFields(content);
        if (missing.length) throw new UserError(`Lengkapi dulu: ${missing.join(", ")}.`);
        const guestCount = await countGuests(tx, id);
        const problems = planProblems(plan, { content, photos, guestCount });
        if (problems.length) {
          throw new UserError(`Paket ${plan.name} belum cocok. ${joinProblems(problems)}`);
        }

        const { name, guestLimit, photoLimit, hasGift, activeDays, price } = plan;
        await tx.insert(orders).values({
          userId: viewer.id,
          invitationId: id,
          title: coupleName(content),
          plan: { name, guestLimit, photoLimit, hasGift, activeDays },
          price,
          customerName: viewer.name,
          customerEmail: viewer.email,
          customerPhone: phone,
        });
        await tx.update(invitations).set({ status: STATUS.PENDING }).where(eq(invitations.id, id));
        if (!viewer.phone) await tx.update(user).set({ phone }).where(eq(user.id, viewer.id));
      });
    } catch (err) {
      if (pgCode(err) === "23505") throw new UserError("Undangan ini sudah punya pesanan.");
      throw err;
    }
    refresh();
  });
}

async function cancelOpenOrder(tx, invitationId, viewer) {
  const order = await openOrder(tx, invitationId);
  if (!order) return false;
  await tx.update(orders).set({ status: ORDER_STATUS.CANCELLED }).where(eq(orders.id, order.id));
  await tx.insert(orderLogs).values({
    orderId: order.id,
    oldStatus: order.status,
    newStatus: ORDER_STATUS.CANCELLED,
    changedBy: viewer.name,
  });
  return true;
}

export async function cancelOrder(id) {
  return run(async () => {
    const viewer = await assertBuyer();
    await db.transaction(async (tx) => {
      await lockOwn(tx, id, viewer);
      if (!(await cancelOpenOrder(tx, id, viewer))) {
        throw new UserError("Pesanan ini sudah diproses admin. Muat ulang halaman.");
      }
      await tx.update(invitations).set({ status: STATUS.DRAFT }).where(eq(invitations.id, id));
    });
    refresh();
  });
}

/* ---------- Tamu ---------- */

function assertActive(invitation) {
  if (shownStatus(invitation) !== STATUS.ACTIVE) {
    throw new UserError("Tamu bisa ditambahkan setelah undangan aktif.");
  }
}

/** Menyimpan baris yang benar saja. Baris bermasalah dikembalikan ke pembeli. */
export async function addGuests(id, pasted) {
  return run(async () => {
    const viewer = await assertBuyer();
    const added = await db.transaction(async (tx) => {
      const invitation = await lockOwn(tx, id, viewer);
      assertActive(invitation);
      const current = await tx
        .select({ phone: guests.phone })
        .from(guests)
        .where(eq(guests.invitationId, id));
      const rows = parseGuests(
        text(pasted, "Daftar tamu", { max: 200_000 }),
        current.map((g) => g.phone).filter(Boolean),
      );
      if (rows.length > MAX_GUESTS_PER_PASTE) {
        throw new UserError(`Maksimal ${MAX_GUESTS_PER_PASTE} baris sekali tempel.`);
      }
      const good = rows.filter((r) => !r.problem);
      if (!good.length) throw new UserError("Belum ada baris yang bisa disimpan.");
      const limit = invitation.plan.guestLimit ?? MAX_GUESTS;
      if (current.length + good.length > limit) {
        throw new UserError(
          `Paket ${invitation.plan.name} maksimal ${limit} tamu. Sisa tempatmu ${Math.max(0, limit - current.length)}.`,
        );
      }
      const now = Date.now();
      await tx.insert(guests).values(
        good.map(({ name, phone }, i) => ({
          invitationId: id,
          name,
          phone,
          code: randomCode(10),
          // Urutannya mengikuti daftar yang ditempel.
          createdAt: new Date(now + i),
        })),
      );
      return good.length;
    });
    refresh();
    return added;
  });
}

/** Mengunci undangan lewat tamunya, sekaligus memastikan pemiliknya benar. */
async function changeGuest(guestId, change) {
  const viewer = await assertBuyer();
  await db.transaction(async (tx) => {
    const [guest] = await tx
      .select()
      .from(guests)
      .where(eq(guests.id, uuid(guestId, "Tamu")));
    if (!guest) throw new UserError("Tamu ini sudah dihapus.");
    await lockOwn(tx, guest.invitationId, viewer);
    await change(tx, guest);
  });
  refresh();
}

const setGuest = (tx, id, values) => tx.update(guests).set(values).where(eq(guests.id, id));

export async function updateGuest(guestId, form) {
  return run(() =>
    changeGuest(guestId, async (tx, guest) => {
      const name = text(form?.name, "Nama tamu", { max: 80 });
      const phone = form.phone?.trim() ? normalizePhone(form.phone) : null;
      if (form.phone?.trim() && !phone) throw new UserError("Nomor WhatsApp tidak valid.");
      if (phone) {
        const [same] = await tx
          .select({ name: guests.name })
          .from(guests)
          .where(
            and(
              eq(guests.invitationId, guest.invitationId),
              eq(guests.phone, phone),
              ne(guests.id, guest.id),
            ),
          );
        if (same) throw new UserError(`Nomor itu sudah dipakai ${same.name}.`);
      }
      await setGuest(tx, guest.id, { name, phone });
    }),
  );
}

export async function setGuestSent(guestId, sent) {
  return run(() =>
    changeGuest(guestId, (tx, guest) =>
      setGuest(tx, guest.id, { sentAt: sent ? new Date() : null }),
    ),
  );
}

export async function setWishHidden(guestId, hidden) {
  return run(() =>
    changeGuest(guestId, (tx, guest) => setGuest(tx, guest.id, { messageHidden: hidden === true })),
  );
}

export async function deleteGuest(guestId) {
  return run(() =>
    changeGuest(guestId, (tx, guest) => tx.delete(guests).where(eq(guests.id, guest.id))),
  );
}

export async function saveMessage(id, message) {
  return run(async () => {
    const viewer = await assertBuyer();
    const clean = text(message, "Pesan", { max: 1500 });
    if (!clean.includes("{link}")) {
      throw new UserError("Pesan harus berisi {link}, supaya tamu bisa membuka undangannya.");
    }
    await db.transaction(async (tx) => {
      await lockOwn(tx, id, viewer);
      await tx.update(invitations).set({ messageTemplate: clean }).where(eq(invitations.id, id));
    });
    refresh();
  });
}

/* ---------- Jawaban tamu ---------- */

/** Tanpa login. Kode acak di link hanya bisa mengubah jawaban tamu itu sendiri. */
export async function submitRsvp(code, form) {
  return run(async () => {
    const [row] = await db
      .select({ guest: guests, invitation: invitations })
      .from(guests)
      .innerJoin(invitations, eq(invitations.id, guests.invitationId))
      .where(eq(guests.code, text(code, "Link tamu")));
    if (!row || shownStatus(row.invitation) !== STATUS.ACTIVE || !row.invitation.content.showRsvp) {
      throw new UserError("Undangan ini sudah tidak menerima jawaban.");
    }
    if (!form?.attendance) throw new UserError("Pilih dulu, hadir atau tidak.");
    const attendance = oneOf(form.attendance, ATTENDANCE, "Kehadiran");
    const message = text(form.message, "Ucapan", { max: 500, required: false });
    await db
      .update(guests)
      .set({
        attendance,
        headcount:
          attendance === "Tidak hadir"
            ? 0
            : wholeNumber(form.headcount, "Jumlah orang", { min: 1, max: 10 }),
        message,
        respondedAt: new Date(),
      })
      .where(eq(guests.id, row.guest.id));
  });
}
