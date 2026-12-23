// Pakai: npm run admin -- email@contoh.com (akunnya harus sudah mendaftar)
import { eq } from "drizzle-orm";
import "./env.mjs";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Tulis emailnya: npm run admin -- email@contoh.com");
  process.exit(1);
}
const { connect, lockLocalDatabase } = await import("../src/db/connect.js");
const { user } = await import("../src/db/schema.js");
if (!process.env.DATABASE_URL && !(await lockLocalDatabase())) {
  console.error("Hentikan dulu Ciptain yang sedang berjalan (Ctrl+C), lalu ulangi.");
  process.exit(1);
}
const { db, close } = connect();
const rows = await db
  .update(user)
  .set({ role: "admin" })
  .where(eq(user.email, email))
  .returning({ id: user.id });
await close();
console.log(rows.length ? `${email} sekarang admin.` : "Email itu belum terdaftar.");
process.exit(rows.length ? 0 : 1);
