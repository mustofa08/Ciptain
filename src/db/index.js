import "server-only";
import { connect, lockLocalDatabase } from "./connect.js";

// Disimpan di globalThis supaya muat ulang saat mengembangkan tidak membuka
// koneksi baru, terutama untuk database lokal.
function open() {
  if (!globalThis.__ciptainDb) {
    globalThis.__ciptainDb = connect();
    if (globalThis.__ciptainDb.local) globalThis.__ciptainLock = lockLocalDatabase();
  }
  return globalThis.__ciptainDb.db;
}

// Baru tersambung saat pertama dipakai, jadi `next build` tidak butuh database.
export const db = new Proxy(
  {},
  {
    get(_target, key) {
      const real = open();
      const value = real[key];
      return typeof value === "function" ? value.bind(real) : value;
    },
  },
);
