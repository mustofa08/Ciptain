import "server-only";
import { and, asc, count, desc, eq, sum } from "drizzle-orm";
import { db } from "@/db";
import { categories, favorites, orders, subcategories, templates, user } from "@/db/schema";
import { ORDER_STATUS } from "./orders.js";

const templateQuery = () =>
  db
    .select({
      id: templates.id,
      name: templates.name,
      description: templates.description,
      price: templates.price,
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

export const listOrdersOf = (userId) =>
  db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt), orders.id);

export const listOrders = (limit) => {
  const query = db.select().from(orders).orderBy(desc(orders.createdAt), orders.id);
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
    revenue: Number(byStatus(ORDER_STATUS.DONE)?.revenue ?? 0),
    recent,
  };
}
