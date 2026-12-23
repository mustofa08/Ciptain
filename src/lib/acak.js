import { randomInt } from "node:crypto";

// Tanpa huruf yang mirip, dan tanpa simbol yang bisa terpotong dari link WhatsApp.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

export const randomCode = (length) =>
  Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join("");
