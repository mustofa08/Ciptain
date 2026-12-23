import { mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzleLocal } from "drizzle-orm/pglite";
import pg from "pg";
import * as schema from "./schema.js";

const LOCAL_DIR = ".data/db";
const LOCK_PORT = 54329;

/** Dengan DATABASE_URL memakai Neon, tanpa itu memakai Postgres lokal di .data. */
export function connect() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000 });
    // Neon memutus koneksi saat tidur. Tanpa ini, putusnya mematikan server.
    pool.on("error", (err) => console.warn("Koneksi database terputus:", err.message));
    return { db: drizzlePg(pool, { schema }), local: false, close: () => pool.end() };
  }
  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL belum diisi. Database lokal tidak bisa dipakai di server online.",
    );
  }
  mkdirSync(LOCAL_DIR, { recursive: true });
  const client = new PGlite(LOCAL_DIR);
  return { db: drizzleLocal(client, { schema }), local: true, close: () => client.close() };
}

/**
 * Database lokal rusak kalau dibuka dua proses sekaligus. Port ini menjadi
 * penanda, dan lepas sendiri saat prosesnya mati. Null kalau sedang dipakai.
 */
export function lockLocalDatabase() {
  return new Promise((resolve) => {
    const server = createServer();
    server.unref();
    server.once("error", () => resolve(null));
    server.listen(LOCK_PORT, "127.0.0.1", () => resolve(server));
  });
}
