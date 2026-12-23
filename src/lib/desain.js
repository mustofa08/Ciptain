/**
 * Desain undangan dan pilihan warnanya. Tampilannya digambar di
 * src/components/undangan. Desain baru didaftarkan di sini.
 */
export const DESIGNS = {
  melati: { name: "Melati", palettes: ["sage", "mawar", "langit"] },
  senja: { name: "Senja", palettes: ["terakota", "hitam", "zaitun"] },
  kawung: { name: "Kawung", palettes: ["sogan", "biru", "marun"] },
};

/** Semua pasangan teks dan latar sudah cukup kontras untuk dibaca. */
export const PALETTES = {
  sage: {
    name: "Hijau sage",
    bg: "#f7f8f3",
    card: "#ffffff",
    text: "#2f3a30",
    soft: "#566257",
    accent: "#55705a",
    accent2: "#c9d6c2",
    on: "#ffffff",
  },
  mawar: {
    name: "Mawar",
    bg: "#fdf6f4",
    card: "#ffffff",
    text: "#43302f",
    soft: "#745653",
    accent: "#a34f52",
    accent2: "#f0cfc9",
    on: "#ffffff",
  },
  langit: {
    name: "Biru langit",
    bg: "#f4f8fb",
    card: "#ffffff",
    text: "#26364a",
    soft: "#51647a",
    accent: "#3a6a94",
    accent2: "#c8dcec",
    on: "#ffffff",
  },
  terakota: {
    name: "Terakota",
    bg: "#f8f1e9",
    card: "#fffaf4",
    text: "#3b2a22",
    soft: "#6e564a",
    accent: "#a84f2d",
    accent2: "#e9b48f",
    on: "#ffffff",
  },
  hitam: {
    name: "Hitam putih",
    bg: "#fafafa",
    card: "#ffffff",
    text: "#161616",
    soft: "#555555",
    accent: "#161616",
    accent2: "#d9d9d9",
    on: "#ffffff",
  },
  zaitun: {
    name: "Zaitun",
    bg: "#f5f4ea",
    card: "#fdfcf5",
    text: "#30331f",
    soft: "#5c6044",
    accent: "#62682f",
    accent2: "#cfd09a",
    on: "#ffffff",
  },
  sogan: {
    name: "Cokelat sogan",
    bg: "#2c1c12",
    card: "#3a271a",
    text: "#f8ecd8",
    soft: "#dcc6a4",
    accent: "#dcaf62",
    accent2: "#7a5630",
    on: "#2c1c12",
  },
  biru: {
    name: "Biru tua",
    bg: "#12203a",
    card: "#1b2d4d",
    text: "#f1f4fa",
    soft: "#bccadf",
    accent: "#dcbc78",
    accent2: "#3a5482",
    on: "#12203a",
  },
  marun: {
    name: "Marun",
    bg: "#3a1019",
    card: "#4a1822",
    text: "#fbeee6",
    soft: "#e3c3bb",
    accent: "#e0b56c",
    accent2: "#7d3340",
    on: "#3a1019",
  },
};

export const isDesign = (design, palette) => !!DESIGNS[design]?.palettes.includes(palette);

/** Latar di kiri dan kanan undangan pada layar lebar, sedikit lebih gelap dari undangannya. */
export const backdrop = (palette) =>
  `color-mix(in srgb, ${PALETTES[palette].bg} 82%, ${PALETTES[palette].accent2})`;
