import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  globalIgnores([".next/**", ".data/**", "drizzle/**"]),
  ...nextVitals,
  {
    // Gambar sudah berukuran kecil dan dilayani dari /files, jadi memakai <img> biasa.
    rules: { "@next/next/no-img-element": "off" },
  },
]);
