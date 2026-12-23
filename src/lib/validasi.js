import { UserError } from "./errors.js";

export function text(value, label, { max = 200, required = true } = {}) {
  const clean = typeof value === "string" ? value.trim() : "";
  if (required && !clean) throw new UserError(`${label} wajib diisi.`);
  if (clean.length > max) throw new UserError(`${label} maksimal ${max} huruf.`);
  return clean;
}

export function wholeNumber(value, label, { min, max }) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new UserError(`${label} harus angka ${min} sampai ${max}.`);
  }
  return number;
}

export function oneOf(value, options, label) {
  if (!options.includes(value)) throw new UserError(`${label} tidak dikenal.`);
  return value;
}

export function uuid(value, label) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(String(value))) {
    throw new UserError(`${label} tidak dikenal.`);
  }
  return value;
}

/** Hanya alamat di dalam toko, supaya link masuk tidak bisa mengarah ke situs lain. */
export function safeNext(value) {
  return typeof value === "string" && /^\/(?![/\\])[^\\\s]*$/.test(value) ? value : null;
}
