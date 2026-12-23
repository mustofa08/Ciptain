import assert from "node:assert/strict";
import test from "node:test";
import { DESIGNS, PALETTES } from "../src/lib/desain.js";
import * as u from "../src/lib/undangan.js";

const lengkap = u.cleanContent({
  groom: { nick: "Bagas" },
  bride: { nick: "Rani" },
  akad: { date: "2027-06-12", start: "08:00", place: "Masjid" },
  resepsi: { on: false },
});

test("daftar tamu tempelan dipecah menjadi nama dan nomor", () => {
  const rows = u.parseGuests(
    [
      "1. Budi Santoso 0812-3456-7890",
      "Siti\t+62 813 1111 2222",
      "6281422223333, Pak Joko",
      "Keluarga Besar Pak RT",
      "",
      "Ani; 081234567890",
      "Tono 0812",
      "0815 5555 6666",
    ].join("\n"),
  );
  assert.deepEqual(rows.map((r) => [r.name, r.phone]).slice(0, 4), [
    ["Budi Santoso", "6281234567890"],
    ["Siti", "6281311112222"],
    ["Pak Joko", "6281422223333"],
    ["Keluarga Besar Pak RT", null],
  ]);
  assert.equal(rows[3].problem, null);
  assert.match(rows[4].problem, /sudah ada/);
  assert.equal(rows[6].problem, "Namanya belum ada");
});

test("nomor yang rusak ditandai, bukan dibuang diam-diam", () => {
  assert.match(u.parseGuests("Rudi 0211234567")[0].problem, /tidak dikenali/);
  assert.match(u.parseGuests("Rudi 081234567890", ["6281234567890"])[0].problem, /sudah ada/);
});

test("100 tamu dalam sekali tempel", () => {
  const text = Array.from(
    { length: 100 },
    (_, i) => `Tamu ${i} 0812${String(i).padStart(8, "0")}`,
  ).join("\n");
  const rows = u.parseGuests(text);
  assert.equal(rows.filter((r) => !r.problem && r.phone).length, 100);
  assert.equal(rows[7].name, "Tamu 7");
});

test("isi aneh dibersihkan", () => {
  const c = u.cleanContent({
    groom: { nick: { a: 1 } },
    akad: { date: "2027-02-31", start: "25:00", mapUrl: "https://jahat.com/maps" },
    gifts: "x",
    zone: "XX",
  });
  assert.equal(c.groom.nick, "");
  assert.equal(c.akad.date, "");
  assert.equal(c.akad.start, "");
  assert.equal(c.akad.mapUrl, "");
  assert.deepEqual(c.gifts, []);
  assert.equal(c.zone, "WIB");
  assert.deepEqual(u.cleanContent(null), u.emptyContent());
});

test("link peta hanya Google Maps", () => {
  assert.ok(u.cleanMapUrl("https://maps.app.goo.gl/abc"));
  assert.ok(u.cleanMapUrl("https://www.google.com/maps/place/x"));
  for (const bad of [
    "javascript:alert(1)",
    "https://google.com.jahat.com/maps",
    "https://www.google.com/url?q=x",
    "http://maps.google.com/x",
  ]) {
    assert.equal(u.cleanMapUrl(bad), "");
  }
});

test("kekurangan sebelum memesan", () => {
  assert.deepEqual(u.missingFields(lengkap), []);
  assert.ok(u.missingFields(u.emptyContent()).length >= 8);
});

test("masa aktif dan status berakhir", () => {
  const until = u.activeUntil(lengkap, 30);
  assert.equal(until.toISOString(), "2027-07-12T16:59:59.000Z");
  const inv = { status: "Aktif", activeUntil: until };
  assert.equal(u.shownStatus(inv, until.getTime() - 1), "Aktif");
  assert.equal(u.shownStatus(inv, until.getTime() + 1), "Berakhir");
  assert.equal(u.startsAt(lengkap), Date.parse("2027-06-12T01:00:00Z"));
});

test("batas paket", () => {
  const hemat = { photoLimit: 1, hasGift: false, guestLimit: 2 };
  const berat = { content: { ...lengkap, gifts: [{}] }, photos: ["a", "b"], guestCount: 3 };
  assert.equal(u.planProblems(hemat, berat).length, 3);
  assert.equal(u.planProblems({ photoLimit: 5, hasGift: true, guestLimit: null }, berat).length, 0);
});

test("semua warna undangan terbaca (kontras minimal 4,5)", () => {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  for (const [key, p] of Object.entries(PALETTES)) {
    for (const [a, b] of [
      ["text", "bg"],
      ["soft", "bg"],
      ["soft", "card"],
      ["accent", "bg"],
      ["accent", "card"],
      ["on", "accent"],
    ]) {
      assert.ok(
        ratio(p[a], p[b]) >= 4.5,
        `${key}: ${a} di ${b} hanya ${ratio(p[a], p[b]).toFixed(2)}`,
      );
    }
  }
  for (const d of Object.values(DESIGNS)) for (const p of d.palettes) assert.ok(PALETTES[p]);
});
