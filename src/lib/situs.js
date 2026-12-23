import "server-only";
import { headers } from "next/headers";

/** Alamat toko, misalnya https://ciptain.com, untuk link tamu dan pratinjau WhatsApp. */
export async function siteUrl() {
  if (process.env.BETTER_AUTH_URL) return new URL(process.env.BETTER_AUTH_URL).origin;
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "localhost:3000";
  const protocol = list.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}
