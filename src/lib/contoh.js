import { cleanContent } from "./undangan.js";

/** Isi contoh untuk etalase template. Tanggalnya selalu di masa depan. */
export function sampleContent() {
  const day = new Date(Date.now() + 90 * 86_400_000);
  day.setUTCDate(day.getUTCDate() + ((6 - day.getUTCDay() + 7) % 7));
  const date = day.toISOString().slice(0, 10);
  const place = { date, place: "Gedung Contoh", address: "Jalan Contoh No. 1, Yogyakarta" };
  return cleanContent({
    groom: {
      nick: "Bagas",
      full: "Bagas Pratama",
      parents: "Putra dari Bapak Contoh dan Ibu Contoh",
    },
    bride: {
      nick: "Rani",
      full: "Rani Lestari",
      parents: "Putri dari Bapak Contoh dan Ibu Contoh",
    },
    akad: { ...place, start: "08:00", end: "10:00" },
    resepsi: { ...place, start: "11:00", end: "14:00" },
    gifts: [{ bank: "Bank Contoh", number: "000 000 0000", holder: "Rani Lestari" }],
  });
}

export const SAMPLE_WISHES = [
  {
    id: "1",
    name: "Dimas dan keluarga",
    message: "Selamat menempuh hidup baru, semoga bahagia selalu.",
  },
];
