/** Warna toko diatur di sini, jadi mengganti gaya cukup dari satu tempat. */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        teks: { DEFAULT: "#1f2937", soft: "#4b5563", garis: "#e5e7eb" },
        utama: { DEFAULT: "#2563eb", gelap: "#1d4ed8", muda: "#eff6ff" },
        lembut: "#dbeafe",
      },
    },
  },
  plugins: [],
};
