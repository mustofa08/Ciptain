import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { betterAuth } from "better-auth";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema.js";

const SITE = "http://localhost:3000";
Object.assign(process.env, {
  GOOGLE_CLIENT_ID: "id-uji",
  GOOGLE_CLIENT_SECRET: "rahasia-uji",
  BETTER_AUTH_SECRET: "kunci-uji-yang-cukup-panjang-untuk-tes",
  BETTER_AUTH_URL: SITE,
});
const { authOptions } = await import("../src/lib/auth-options.js");
const db = drizzle(new PGlite(), { schema });
await migrate(db, { migrationsFolder: "drizzle" });
const auth = betterAuth(authOptions(db));

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const cookies = (response) =>
  response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
const findUser = async (email) =>
  (await db.select().from(schema.user).where(eq(schema.user.email, email)))[0];
const findAccounts = (userId) =>
  db.select().from(schema.account).where(eq(schema.account.userId, userId));

let lastCookie;

/** Menjalani alur masuk Google dari awal sampai kembali. Server Google-nya ditiru. */
async function signInWithGoogle(t, profile) {
  const start = await auth.handler(
    new Request(`${SITE}/api/auth/sign-in/social`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: SITE },
      body: JSON.stringify({
        provider: "google",
        callbackURL: "/buat/senja?simpan=1",
        errorCallbackURL: "/login",
      }),
    }),
  );
  const url = new URL((await start.json()).url);
  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.searchParams.get("redirect_uri"), `${SITE}/api/auth/callback/google`);

  const idToken = `${encode({ alg: "RS256" })}.${encode({ email_verified: true, ...profile })}.x`;
  t.mock.method(globalThis, "fetch", async (target) => {
    assert.equal(String(target?.url ?? target), "https://oauth2.googleapis.com/token");
    return Response.json({ access_token: "token-uji", id_token: idToken, token_type: "Bearer" });
  });
  const state = encodeURIComponent(url.searchParams.get("state"));
  const response = await auth.handler(
    new Request(`${SITE}/api/auth/callback/google?code=kode&state=${state}`, {
      headers: { cookie: cookies(start) },
    }),
  );
  t.mock.restoreAll();
  lastCookie = cookies(response);
  return response.headers.get("location");
}

test("pengguna baru dari Google menjadi pembeli biasa dan kembali ke drafnya", async (t) => {
  const profile = {
    sub: "g1",
    email: "baru@contoh.test",
    name: "Pembeli Baru",
    picture: "https://foto.test/a.png",
    role: "admin",
  };
  assert.match(await signInWithGoogle(t, profile), /\/buat\/senja\?simpan=1$/);
  const user = await findUser(profile.email);
  assert.equal(user.role, "user");
  assert.equal(user.image, null);
  assert.equal(user.emailVerified, true);
  const [account] = await findAccounts(user.id);
  assert.deepEqual([account.accessToken, account.idToken], [null, null]);

  await signInWithGoogle(t, profile);
  assert.equal((await findAccounts(user.id)).length, 1);

  // Akun Google bisa membuat password, lalu masuk dengan email juga.
  const password = "password-uji";
  await auth.api.setPassword({
    body: { newPassword: password },
    headers: new Headers({ cookie: lastCookie }),
  });
  const signIn = await auth.api.signInEmail({ body: { email: profile.email, password } });
  assert.equal(signIn.user.id, user.id);
});

test("akun email hanya tersambung otomatis kalau emailnya sudah terverifikasi", async (t) => {
  const email = "lama@contoh.test";
  await auth.api.signUpEmail({ body: { name: "Lama", email, password: "password-uji" } });
  const { id } = await findUser(email);
  const profile = { sub: "g2", email, name: "Lama" };

  assert.match(await signInWithGoogle(t, profile), /\/login\?error=account_not_linked/);
  assert.equal((await findAccounts(id)).length, 1);

  await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, id));
  assert.match(await signInWithGoogle(t, profile), /\/buat\/senja/);
  assert.equal((await findAccounts(id)).length, 2);
});
