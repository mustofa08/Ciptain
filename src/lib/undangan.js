import { normalizePhone } from "./format.js";

export const STATUS = {
  DRAFT: "Draf",
  PENDING: "Menunggu bayar",
  ACTIVE: "Aktif",
  ENDED: "Berakhir",
};
export const ATTENDANCE = ["Hadir", "Belum pasti", "Tidak hadir"];
export const ZONES = { WIB: "+07:00", WITA: "+08:00", WIT: "+09:00" };
export const MAX_GIFTS = 3;
export const MAX_GUESTS_PER_PASTE = 1000;

const DEFAULT_GREETING =
  "Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu di hari bahagia kami.";

export const DEFAULT_MESSAGE = `Kepada Yth. {nama},

Dengan bahagia kami mengundang Bapak/Ibu/Saudara/i ke pernikahan kami, {mempelai}.

Undangan lengkapnya bisa dibuka di sini:
{link}

Merupakan kehormatan bagi kami apabila berkenan hadir. Terima kasih.`;

const clean = (value, max = 120) => (typeof value === "string" ? value : "").trim().slice(0, max);
const cleanDate = (value) => {
  const text = clean(value, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) ? text : "";
};
const cleanTime = (value) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(value ?? "") ? value : "");

/** Hanya link Google Maps, supaya tombol peta tidak bisa mengarah ke situs penipuan. */
export function cleanMapUrl(value) {
  try {
    const url = new URL(clean(value, 600));
    const isMaps =
      ["maps.app.goo.gl", "maps.google.com", "maps.google.co.id"].includes(url.hostname) ||
      (/^(www\.)?google\.(com|co\.id)$/.test(url.hostname) && url.pathname.startsWith("/maps")) ||
      (url.hostname === "goo.gl" && url.pathname.startsWith("/maps"));
    return url.protocol === "https:" && isMaps ? url.href : "";
  } catch {
    return "";
  }
}

const person = (p) => ({
  nick: clean(p?.nick, 30),
  full: clean(p?.full, 80),
  parents: clean(p?.parents, 160),
});
const event = (e) => ({
  on: e?.on !== false,
  date: cleanDate(e?.date),
  start: cleanTime(e?.start),
  end: cleanTime(e?.end),
  place: clean(e?.place, 100),
  address: clean(e?.address, 300),
  mapUrl: cleanMapUrl(e?.mapUrl),
});

/** Menyusun ulang isi undangan ke bentuk yang dikenal. Isian aneh dibuang. */
export function cleanContent(input) {
  const gifts = Array.isArray(input?.gifts) ? input.gifts : [];
  return {
    groom: person(input?.groom),
    bride: person(input?.bride),
    greeting: clean(input?.greeting ?? DEFAULT_GREETING, 600),
    zone: input?.zone in ZONES ? input.zone : "WIB",
    akad: event(input?.akad),
    resepsi: event(input?.resepsi),
    akadName: clean(input?.akadName ?? "Akad nikah", 40) || "Akad nikah",
    gifts: gifts.slice(0, MAX_GIFTS).map((g) => ({
      bank: clean(g?.bank, 40),
      number: clean(g?.number, 40),
      holder: clean(g?.holder, 80),
    })),
    showCountdown: input?.showCountdown !== false,
    showRsvp: input?.showRsvp !== false,
  };
}

export const emptyContent = () => cleanContent({});

/** Yang masih kurang sebelum undangan bisa dipesan. */
export function missingFields(content) {
  const missing = [];
  if (!content.groom.nick) missing.push("Nama panggilan mempelai pria");
  if (!content.bride.nick) missing.push("Nama panggilan mempelai wanita");
  const events = [
    [content.akad, content.akadName],
    [content.resepsi, "Resepsi"],
  ].filter(([e]) => e.on);
  if (!events.length) missing.push("Minimal satu acara");
  for (const [e, name] of events) {
    if (!e.date) missing.push(`Tanggal ${name}`);
    if (!e.start) missing.push(`Jam mulai ${name}`);
    if (!e.place) missing.push(`Tempat ${name}`);
  }
  if (content.gifts.some((g) => !g.bank || !g.number || !g.holder)) {
    missing.push("Data amplop digital yang belum lengkap");
  }
  return missing;
}

export const coupleName = (content) =>
  [content.bride.nick, content.groom.nick].filter(Boolean).join(" & ") || "Undangan tanpa nama";

export const activeEvents = (content) =>
  [
    { name: content.akadName, ...content.akad },
    { name: "Resepsi", ...content.resepsi },
  ].filter((e) => e.on);

const dates = (content) =>
  activeEvents(content)
    .map((e) => e.date)
    .filter(Boolean)
    .sort();
export const firstDate = (content) => dates(content)[0] ?? "";

/** Acara paling awal sebagai waktu pasti, untuk hitung mundur. */
export function startsAt(content) {
  const times = activeEvents(content)
    .filter((e) => e.date)
    .map((e) => Date.parse(`${e.date}T${e.start || "00:00"}:00${ZONES[content.zone]}`));
  return times.length ? Math.min(...times) : null;
}

/** Akhir hari ke-N setelah acara terakhir. */
export function activeUntil(content, days) {
  const end = Date.parse(`${dates(content).at(-1)}T23:59:59${ZONES[content.zone]}`);
  return new Date(end + days * 86_400_000);
}

/** Status untuk ditampilkan. "Berakhir" dihitung dari tanggal, jadi tidak perlu tugas berkala. */
export const shownStatus = (invitation, now = Date.now()) =>
  invitation.status === STATUS.ACTIVE && new Date(invitation.activeUntil).getTime() < now
    ? STATUS.ENDED
    : invitation.status;

const dateFormat = (options) => new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...options });
const LONG = dateFormat({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const longDate = (date) => (date ? LONG.format(new Date(`${date}T00:00:00Z`)) : "");
export const dotDate = (date) => date.split("-").reverse().join(" . ");

export function timeRange(event, zone) {
  if (!event.start) return "";
  const dot = (t) => t.replace(":", ".");
  return `${dot(event.start)}${event.end ? ` - ${dot(event.end)}` : " - selesai"} ${zone}`;
}

export const mapLink = (event) =>
  event.mapUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [event.place, event.address].filter(Boolean).join(", "),
  )}`;

/** Batas paket yang tidak dipenuhi isi undangan ini. */
export function planProblems(plan, { content, photos, guestCount = 0 }) {
  const problems = [];
  if (photos.length > plan.photoLimit) {
    problems.push(`Maksimal ${plan.photoLimit} foto, undanganmu punya ${photos.length}`);
  }
  if (!plan.hasGift && content.gifts.length) problems.push("Tidak termasuk amplop digital");
  if (plan.guestLimit !== null && guestCount > plan.guestLimit) {
    problems.push(`Maksimal ${plan.guestLimit} tamu, kamu punya ${guestCount}`);
  }
  return problems;
}

/* ---------- Tamu ---------- */

// Nomor boleh di awal atau akhir baris, dengan spasi, titik, strip, atau kurung.
// Awalan yang paling jelas dicoba dulu, supaya "Meja 8 0812..." tidak salah baca.
const PHONES = [/(?:\+\s*|\b)62[\d\s().-]{7,}\d/, /\b0\s*8[\d\s().-]{6,}\d/, /\b8[\d\s().-]{6,}\d/];

function findPhone(line) {
  for (const pattern of PHONES) {
    const found = pattern.exec(line)?.[0];
    const phone = found && normalizePhone(found);
    if (phone) return { found, phone };
  }
  return { found: "", phone: null };
}

/**
 * Memecah daftar tempelan menjadi tamu, satu baris satu tamu.
 * `known` berisi nomor yang sudah ada di daftar.
 */
export function parseGuests(input, known = []) {
  const seen = new Set(known);
  return String(input)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const { found, phone } = findPhone(line);
      const name = line
        .replace(found, " ")
        .replace(/^\s*\d{1,4}\s*[.)]\s*/, "")
        .replace(/[\t;,|]+/g, " ")
        .replace(/\s+/g, " ")
        .replace(/^[\s:.-]+|[\s:-]+$/g, "")
        .slice(0, 80);
      let problem = null;
      if (!name) problem = "Namanya belum ada";
      else if (!phone && /\d{6,}/.test(line.replace(/[\s().-]/g, "")))
        problem = "Nomornya tidak dikenali";
      else if (phone && seen.has(phone)) problem = "Nomornya sudah ada di daftar";
      if (phone && !problem) seen.add(phone);
      return { line, name, phone, problem };
    });
}

export const guestMessage = (template, { name, link, couple }) =>
  (template || DEFAULT_MESSAGE)
    .replaceAll("{nama}", name)
    .replaceAll("{link}", link)
    .replaceAll("{mempelai}", couple);
