import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import * as schema from "../db/schema.js";
import { normalizePhone } from "./format.js";

function cleanUser(data) {
  const result = { ...data };
  if (data.name !== undefined) {
    result.name = String(data.name).trim().slice(0, 100);
    if (!result.name) throw new APIError("BAD_REQUEST", { code: "INVALID_NAME" });
  }
  if (data.phone) {
    result.phone = normalizePhone(data.phone);
    if (!result.phone) throw new APIError("BAD_REQUEST", { code: "INVALID_PHONE" });
  }
  return { data: result };
}

/** Dipakai bersama oleh server dan skrip pembuat akun contoh. */
export function authOptions(db) {
  return {
    database: drizzleAdapter(db, { provider: "pg", schema }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL || undefined,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      revokeSessionsOnPasswordReset: true,
    },
    user: {
      additionalFields: {
        phone: { type: "string", required: false },
        // input: false, jadi pendaftar tidak bisa mengirim role admin sendiri.
        role: { type: "string", required: false, defaultValue: "user", input: false },
      },
    },
    databaseHooks: {
      user: { create: { before: cleanUser }, update: { before: cleanUser } },
    },
    rateLimit: { storage: "database" },
    telemetry: { enabled: false },
  };
}
