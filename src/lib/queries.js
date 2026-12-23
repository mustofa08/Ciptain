import "server-only";
import { and, asc, count, desc, eq, getTableColumns, inArray, ne, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  account,
  categories,
  favorites,
  guests,
  invitations,
  orders,
  packages,
  subcategories,
  templates,
  user,
} from "@/db/schema";
import { ORDER_STATUS } from "./orders.js";

const templateQuery = () =>
  db
    .select({
      id: templates.id,
      name: templates.name,
      description: templates.description,
      design: templates.design,
      palette: templates.palette,
      image: templates.image,
      isActive: templates.isActive,
      categoryId: templates.categoryId,
      subcategoryId: templates.subcategoryId,
      category: categories.name,
      subcategory: subcategories.name,
    })
    .from(templates)
    .innerJoin(categories, eq(categories.id, templates.categoryId))
    .leftJoin(subcategories, eq(subcategories.id, templates.subcategoryId));

const newestFirst = [desc(templates.createdAt), asc(templates.id)];

export const listActiveTemplates = (limit) => {
  const query = templateQuery()
    .where(eq(templates.isActive, true))
    .orderBy(...newestFirst);
  return limit ? query.limit(limit) : query;
};

export const listAllTemplates = () => templateQuery().orderBy(...newestFirst);

export async function getActiveTemplate(id) {
  const [row] = await templateQuery().where(
    and(eq(templates.id, id), eq(templates.isActive, true)),
  );
  return row ?? null;
}

export async function listCategories() {
  const [cats, subs] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.name)),
    db.select().from(subcategories).orderBy(asc(subcategories.name)),
  ]);
  return cats.map((c) => ({ ...c, subcategories: subs.filter((s) => s.categoryId === c.id) }));
}

/** Hanya favorit yang masih dijual, supaya jumlahnya sama dengan yang tampil di toko. */
export async function listFavoriteIds(viewer) {
  if (!viewer || viewer.isAdmin) return [];
  const rows = await db
    .select({ id: favorites.templateId })
    .from(favorites)
    .innerJoin(templates, eq(templates.id, favorites.templateId))
    .where(and(eq(favorites.userId, viewer.id), eq(templates.isActive, true)));
  return rows.map((r) => r.id);
}

/* ---------- Paket ---------- */

export const listPackages = () => db.select().from(packages).orderBy(asc(packages.price));
export const listActivePackages = () =>
  db.select().from(packages).where(eq(packages.isActive, true)).orderBy(asc(packages.price));

/** Harga paket termurah, untuk tulisan "Mulai Rp ...". */
export async function cheapestPrice() {
  return (await listActivePackages())[0]?.price ?? null;
}

/* ---------- Undangan ---------- */

const isUuid = (id) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

export async function listInvitationsOf(userId) {
  const rows = await db
    .select()
    .from(invitations)
    .where(eq(invitations.userId, userId))
    .orderBy(desc(invitations.createdAt), invitations.id);
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [orderRows, guestRows] = await Promise.all([
    db.select().from(orders).where(inArray(orders.invitationId, ids)).orderBy(desc(orders.number)),
    db
      .select({
        id: guests.invitationId,
        total: count(),
        sent: count(guests.sentAt),
        coming:
          sql`coalesce(sum(${guests.headcount}) filter (where ${guests.attendance} = 'Hadir'), 0)`.mapWith(
            Number,
          ),
      })
      .from(guests)
      .where(inArray(guests.invitationId, ids))
      .groupBy(guests.invitationId),
  ]);
  return rows.map((row) => ({
    ...row,
    order: orderRows.find((o) => o.invitationId === row.id) ?? null,
    guests: guestRows.find((g) => g.id === row.id) ?? { total: 0, sent: 0, coming: 0 },
  }));
}

/** Undangan milik pengguna ini beserta pesanan terakhirnya, atau null. */
export async function getOwnInvitation(viewer, id) {
  if (!isUuid(id)) return null;
  const [row] = await db
    .select()
    .from(invitations)
    .where(and(eq(invitations.id, id), eq(invitations.userId, viewer.id)));
  if (!row) return null;
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.invitationId, id))
    .orderBy(desc(orders.number))
    .limit(1);
  return { ...row, order: order ?? null };
}

export const listGuests = (invitationId) =>
  db
    .select()
    .from(guests)
    .where(eq(guests.invitationId, invitationId))
    .orderBy(asc(guests.createdAt), asc(guests.name), guests.id);

export async function getInvitationBySlug(slug) {
  const [row] = await db.select().from(invitations).where(eq(invitations.slug, slug));
  return row ?? null;
}

export async function getGuestByCode(invitationId, code) {
  const [row] = await db
    .select()
    .from(guests)
    .where(and(eq(guests.invitationId, invitationId), eq(guests.code, code)));
  return row ?? null;
}

/** Ucapan untuk dilihat semua tamu. Nomor HP dan kode tidak ikut dikirim. */
export const listWishes = (invitationId) =>
  db
    .select({ id: guests.id, name: guests.name, message: guests.message })
    .from(guests)
    .where(
      and(
        eq(guests.invitationId, invitationId),
        ne(guests.message, ""),
        eq(guests.messageHidden, false),
      ),
    )
    .orderBy(desc(guests.respondedAt), guests.id)
    .limit(200);

/* ---------- Akun ---------- */

/** Cara masuk yang dimiliki pengguna ini. */
export async function getSignInMethods(userId) {
  const rows = await db
    .select({ provider: account.providerId })
    .from(account)
    .where(eq(account.userId, userId));
  const has = (provider) => rows.some((r) => r.provider === provider);
  return { hasPassword: has("credential"), hasGoogle: has("google") };
}

/* ---------- Admin ---------- */

export const listOrders = (limit) => {
  const query = db
    .select({ ...getTableColumns(orders), slug: invitations.slug })
    .from(orders)
    .leftJoin(invitations, eq(invitations.id, orders.invitationId))
    .orderBy(desc(orders.createdAt), orders.id);
  return limit ? query.limit(limit) : query;
};

export const listUsers = () =>
  db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt), user.id);

export async function getSummary() {
  const [roles, statuses, [{ total }], recent] = await Promise.all([
    db.select({ role: user.role, n: count() }).from(user).groupBy(user.role),
    db
      .select({ status: orders.status, n: count(), revenue: sum(orders.price) })
      .from(orders)
      .groupBy(orders.status),
    db.select({ total: count() }).from(templates),
    listOrders(10),
  ]);
  const byRole = (role) => roles.find((r) => r.role === role)?.n ?? 0;
  const byStatus = (status) => statuses.find((s) => s.status === status);
  return {
    users: byRole("user"),
    admins: byRole("admin"),
    templates: total,
    orders: statuses.reduce((n, s) => n + s.n, 0),
    pending: byStatus(ORDER_STATUS.PENDING)?.n ?? 0,
    revenue: Number(byStatus(ORDER_STATUS.PAID)?.revenue ?? 0),
    recent,
  };
}
