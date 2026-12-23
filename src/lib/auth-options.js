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

export const googleEnabled = () =>
  !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

// Ciptain hanya butuh tahu siapa yang masuk, jadi token Google tidak disimpan.
const dropTokens = (data) => ({
  data: { ...data, accessToken: null, refreshToken: null, idToken: null },
});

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
    // Akun email yang belum terverifikasi tidak disambungkan otomatis ke Google,
    // supaya orang lain tidak bisa mendaftarkan emailmu lebih dulu lalu ikut masuk.
    socialProviders: googleEnabled()
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            prompt: "select_account",
            mapProfileToUser: (profile) => ({
              name: profile.name || profile.email.split("@")[0],
              // Foto profil di Ciptain selalu dari unggahan pengguna.
              image: undefined,
            }),
          },
        }
      : {},
    onAPIError: { errorURL: "/login" },
    user: {
      additionalFields: {
        phone: { type: "string", required: false },
        // input: false, jadi pendaftar tidak bisa mengirim role admin sendiri.
        role: { type: "string", required: false, defaultValue: "user", input: false },
      },
    },
    databaseHooks: {
      user: { create: { before: cleanUser }, update: { before: cleanUser } },
      account: { create: { before: dropTokens }, update: { before: dropTokens } },
    },
    rateLimit: { storage: "database" },
    telemetry: { enabled: false },
  };
}
