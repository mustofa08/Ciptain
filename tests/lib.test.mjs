import assert from "node:assert/strict";
import test from "node:test";
import { formatRupiah, normalizePhone, parsePrice } from "../src/lib/format.js";
import { imageType } from "../src/lib/image-type.js";
import { safeNext, text, uuid } from "../src/lib/validasi.js";

test("harga dibaca dari teks maupun angka", () => {
  assert.equal(parsePrice("Rp 99.000"), 99000);
  assert.equal(parsePrice("99.000,00"), 99000);
  assert.equal(parsePrice(""), 0);
  assert.equal(formatRupiah(1500000), "Rp 1.500.000");
});

test("nomor HP dirapikan menjadi 62", () => {
  assert.equal(normalizePhone("0812-3456-7890"), "6281234567890");
  assert.equal(normalizePhone("+62 812 3456 7890"), "6281234567890");
  assert.equal(normalizePhone("12345"), null);
});

test("tujuan setelah masuk tidak bisa ke situs lain", () => {
  assert.equal(safeNext("/user/order/a?x=1"), "/user/order/a?x=1");
  for (const bad of [
    "//jahat.com",
    "/\\jahat.com",
    "https://jahat.com",
    "javascript:alert(1)",
    undefined,
  ]) {
    assert.equal(safeNext(bad), null);
  }
});

test("jenis gambar dibaca dari isinya", () => {
  assert.equal(imageType(Buffer.from([0x89, 0x50, 0x4e, 0x47])), "png");
  assert.equal(imageType(Buffer.from("<svg onload=alert(1)>")), null);
  assert.equal(imageType(Buffer.alloc(0)), null);
});

test("isian kosong, terlalu panjang, dan id palsu ditolak", () => {
  assert.throws(() => text("  ", "Nama"));
  assert.throws(() => text("a".repeat(201), "Nama"));
  assert.throws(() => text({ a: 1 }, "Nama"));
  assert.throws(() => uuid("1; drop table", "Kategori"));
});
