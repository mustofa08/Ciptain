import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const time = (name) => timestamp(name, { withTimezone: true });
const createdAt = () => time("created_at").notNull().defaultNow();
const updatedAt = () => time("updated_at").notNull().defaultNow();

/* ---------- Login (dipakai Better Auth) ---------- */

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    phone: text("phone"),
    role: text("role").notNull().default("user"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check("user_role_valid", sql`${t.role} in ('user', 'admin')`)],
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    expiresAt: time("expires_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: time("access_token_expires_at"),
    refreshTokenExpiresAt: time("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: time("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/* ---------- Toko ---------- */

export const categories = pgTable(
  "categories",
  { id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull() },
  (t) => [uniqueIndex("categories_name_idx").on(sql`lower(${t.name})`)],
);

export const subcategories = pgTable(
  "subcategories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
  },
  (t) => [unique("subcategories_name_unique").on(t.categoryId, t.name)],
);

export const templates = pgTable(
  "templates",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    // Kategori yang masih dipakai template tidak bisa dihapus.
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    subcategoryId: uuid("subcategory_id").references(() => subcategories.id, {
      onDelete: "restrict",
    }),
    // Kunci desain dan warna di src/lib/desain.js. Harga ada di paket.
    design: text("design").notNull(),
    palette: text("palette").notNull(),
    // Kosong berarti sampulnya digambar langsung dari desainnya.
    image: text("image"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("templates_category_idx").on(t.categoryId)],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    templateId: text("template_id")
      .notNull()
      .references(() => templates.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.templateId] })],
);

export const packages = pgTable(
  "packages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    price: integer("price").notNull(),
    // Kosong berarti tanpa batas.
    guestLimit: integer("guest_limit"),
    photoLimit: integer("photo_limit").notNull(),
    hasGift: boolean("has_gift").notNull(),
    // Lama undangan tetap aktif setelah hari acara.
    activeDays: integer("active_days").notNull(),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [
    check("packages_price_valid", sql`${t.price} > 0`),
    check("packages_days_valid", sql`${t.activeDays} > 0`),
  ],
);

export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    templateId: text("template_id").references(() => templates.id, { onDelete: "set null" }),
    slug: text("slug").notNull().unique(),
    design: text("design").notNull(),
    palette: text("palette").notNull(),
    // Susunannya dijaga oleh cleanContent di src/lib/undangan.js.
    content: jsonb("content").notNull(),
    photos: jsonb("photos").notNull().default([]),
    messageTemplate: text("message_template").notNull().default(""),
    status: text("status").notNull().default("Draf"),
    // Disalin dari paket saat pesanan diverifikasi: { name, guestLimit, photoLimit, hasGift, activeDays }
    plan: jsonb("plan"),
    // Hari terakhir aktif. Lewat dari ini, undangan dianggap berakhir.
    activeUntil: time("active_until"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("invitations_status_valid", sql`${t.status} in ('Draf', 'Menunggu bayar', 'Aktif')`),
    index("invitations_user_idx").on(t.userId, t.createdAt),
  ],
);

export const guests = pgTable(
  "guests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    invitationId: uuid("invitation_id")
      .notNull()
      .references(() => invitations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone"),
    // Bagian acak di link tamu, sekaligus kunci untuk mengisi RSVP.
    code: text("code").notNull().unique(),
    sentAt: time("sent_at"),
    attendance: text("attendance"),
    headcount: integer("headcount"),
    message: text("message").notNull().default(""),
    messageHidden: boolean("message_hidden").notNull().default(false),
    respondedAt: time("responded_at"),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "guests_attendance_valid",
      sql`${t.attendance} is null or ${t.attendance} in ('Hadir', 'Belum pasti', 'Tidak hadir')`,
    ),
    index("guests_invitation_idx").on(t.invitationId, t.createdAt),
  ],
);

// Nama, paket, dan harga disalin ke pesanan, supaya riwayat tidak berubah saat
// paket diubah, atau saat undangan dan akunnya dihapus.
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: serial("number").notNull().unique(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    invitationId: uuid("invitation_id").references(() => invitations.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    plan: jsonb("plan").notNull(),
    price: integer("price").notNull(),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    status: text("status").notNull().default("Menunggu bayar"),
    rejectReason: text("reject_reason").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "orders_status_valid",
      sql`${t.status} in ('Menunggu bayar', 'Lunas', 'Ditolak', 'Dibatalkan')`,
    ),
    // Satu undangan hanya boleh punya satu pesanan yang berjalan atau lunas.
    uniqueIndex("orders_open_idx")
      .on(t.invitationId)
      .where(sql`${t.status} in ('Menunggu bayar', 'Lunas')`),
    index("orders_user_idx").on(t.userId, t.createdAt),
    index("orders_created_idx").on(t.createdAt),
  ],
);

export const orderLogs = pgTable(
  "order_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    oldStatus: text("old_status").notNull(),
    newStatus: text("new_status").notNull(),
    changedBy: text("changed_by").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("order_logs_order_idx").on(t.orderId)],
);
