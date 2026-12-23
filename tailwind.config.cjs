/** Warna toko diatur di sini, jadi mengganti gaya cukup dari satu tempat. */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--f-figtree)", "system-ui", "sans-serif"] },
      borderColor: { DEFAULT: "#dbe6ee" },
      divideColor: { DEFAULT: "#dbe6ee" },
      colors: {
        // Tinta: warna mata maskot. Dipakai untuk teks dan bidang gelap.
        teks: { DEFAULT: "#0b2a45", soft: "#48617a", garis: "#dbe6ee" },
        // Biru tua untuk link dan tanda pilihan, karena biru logo terlalu muda untuk teks.
        utama: { DEFAULT: "#0a65ab", gelap: "#084f87", muda: "#e2f2ff" },
        // Biru logo dan bayangan di bawah badan maskot.
        slime: { DEFAULT: "#42befd", gelap: "#2ba5ea", terang: "#6fcfff" },
        lembut: "#cfeaff",
        // Latar halaman dan seksi berselang.
        latar: "#e9f5ff",
      },
    },
  },
  plugins: [],
};
