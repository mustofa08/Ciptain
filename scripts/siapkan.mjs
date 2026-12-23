// Menyiapkan .env.local, tabel, dan data contoh. Aman dijalankan berulang kali.
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import "./env.mjs";

if (process.env.VERCEL) process.exit(0);

function fillEnv() {
  let env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
  if (!env) env = readFileSync(".env.example", "utf8").replace(/^# Salin ke[\s\S]*?\n\n/, "");
  for (const [key, bytes] of [
    ["BETTER_AUTH_SECRET", 32],
    ["ADMIN_PASSWORD", 9],
  ]) {
    if (process.env[key]) continue;
    const value = randomBytes(bytes).toString("base64url");
    const line = new RegExp(`^${key}=[^\\r\\n]*`, "m");
    env = line.test(env)
      ? env.replace(line, `${key}=${value}`)
      : `${env.trimEnd()}\n${key}=${value}\n`;
    process.env[key] = value;
  }
  process.env.ADMIN_EMAIL ||= "admin@ciptain.test";
  writeFileSync(".env.local", env);
}

async function seed(db) {
  const { betterAuth } = await import("better-auth");
  const { eq } = await import("drizzle-orm");
  const { authOptions } = await import("../src/lib/auth-options.js");
  const t = await import("../src/db/schema.js");

  const auth = betterAuth(authOptions(db));
  const { user } = await auth.api.signUpEmail({
    body: {
      name: "Admin Ciptain",
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    },
  });
  await db.update(t.user).set({ role: "admin", emailVerified: true }).where(eq(t.user.id, user.id));

  const [undangan, portofolio] = await db
    .insert(t.categories)
    .values([{ name: "Undangan" }, { name: "Portofolio" }])
    .returning();
  const [nikah, ultah] = await db
    .insert(t.subcategories)
    .values([
      { name: "Pernikahan", categoryId: undangan.id },
      { name: "Ulang tahun", categoryId: undangan.id },
    ])
    .returning();

  mkdirSync(".data/uploads/templates", { recursive: true });
  copyFileSync("src/assets/sample1.png", ".data/uploads/templates/contoh-1.png");
  copyFileSync("src/assets/sample2.png", ".data/uploads/templates/contoh-2.png");
  const item = (id, name, category, sub, price, image) => ({
    id,
    name,
    description: "Template contoh untuk mencoba toko di komputer lokal.",
    categoryId: category.id,
    subcategoryId: sub?.id ?? null,
    price,
    image: `templates/contoh-${image}.png`,
  });
  await db
    .insert(t.templates)
    .values([
      item("contoh-pernikahan", "Contoh Pernikahan", undangan, nikah, 99000, 1),
      item("contoh-ulang-tahun", "Contoh Ulang Tahun", undangan, ultah, 79000, 2),
      item("contoh-portofolio", "Contoh Portofolio", portofolio, null, 149000, 1),
    ]);
}

const { connect, lockLocalDatabase } = await import("../src/db/connect.js");
if (!process.argv.includes("--migrasi")) fillEnv();

// Database Neon hanya diubah lewat `npm run db:migrate`, bukan diam-diam saat dijalankan.
if (process.env.DATABASE_URL && !process.argv.includes("--migrasi")) process.exit(0);

if (!process.env.DATABASE_URL && !(await lockLocalDatabase())) {
  console.error(
    "Ciptain sudah berjalan di terminal lain. Buka itu, atau hentikan dulu dengan Ctrl+C.",
  );
  process.exit(1);
}

const { db, local, close } = connect();
const { migrate } = local
  ? await import("drizzle-orm/pglite/migrator")
  : await import("drizzle-orm/node-postgres/migrator");
await migrate(db, { migrationsFolder: "drizzle" });
if (local && !process.argv.includes("--migrasi")) {
  const { user } = await import("../src/db/schema.js");
  if ((await db.select({ id: user.id }).from(user).limit(1)).length === 0) await seed(db);
  console.log(
    "Database lokal siap. Akun admin ada di .env.local (ADMIN_EMAIL dan ADMIN_PASSWORD).",
  );
} else console.log("Tabel database sudah yang terbaru.");
await close();
process.exit(0);
