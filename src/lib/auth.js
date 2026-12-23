import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { authOptions } from "./auth-options.js";
import { emailEnabled, sendEmail } from "./email.js";

function createAuth() {
  // Tanpa alamat tetap, link ganti password bisa diarahkan ke situs palsu.
  if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL) {
    if (!process.env.BETTER_AUTH_URL) throw new Error("BETTER_AUTH_URL belum diisi.");
  }
  const options = authOptions(db);
  return betterAuth({
    ...options,
    emailAndPassword: {
      ...options.emailAndPassword,
      requireEmailVerification: emailEnabled,
      sendResetPassword: ({ user, url }) =>
        sendEmail({
          to: user.email,
          subject: "Ganti password Ciptain",
          text: `Halo ${user.name},\n\nBuka link ini untuk membuat password baru:\n${url}\n\nLink berlaku 1 jam. Abaikan email ini kalau kamu tidak memintanya.`,
        }),
    },
    emailVerification: {
      sendOnSignUp: emailEnabled,
      sendOnSignIn: emailEnabled,
      autoSignInAfterVerification: true,
      sendVerificationEmail: ({ user, url }) =>
        sendEmail({
          to: user.email,
          subject: "Verifikasi email Ciptain",
          text: `Halo ${user.name},\n\nBuka link ini untuk mengaktifkan akunmu:\n${url}`,
        }),
    },
    plugins: [nextCookies()],
  });
}

let instance;
export const getAuth = () => (instance ??= createAuth());
