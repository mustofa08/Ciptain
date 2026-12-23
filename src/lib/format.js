/** Mengubah harga ("Rp 99.000", "99000", 99000) menjadi angka. */
export function parsePrice(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const withoutCents = String(value).replace(/,\d{1,2}$/, "");
  return parseInt(withoutCents.replace(/\D/g, ""), 10) || 0;
}

export function formatRupiah(value) {
  return `Rp ${parsePrice(value).toLocaleString("id-ID")}`;
}

/** Harga untuk ditampilkan. Teks tanpa angka (misalnya "Gratis") dibiarkan. */
export function displayPrice(value) {
  if (value === null || value === undefined || value === "") return "-";
  return /\d/.test(String(value)) ? formatRupiah(value) : String(value);
}

export function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

/** "Rani & Bagas" menjadi "rani-bagas", untuk alamat halaman. */
export const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-|-$/g, "");

/** Merapikan nomor HP Indonesia menjadi 62xxxxxxxxxx. Null kalau tidak valid. */
export function normalizePhone(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  return /^628\d{7,12}$/.test(digits) ? digits : null;
}
