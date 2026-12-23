/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tombol Next.js menutupi menu bawah di HP.
  devIndicators: false,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  experimental: {
    // Gambar template dibatasi 4 MB di src/lib/storage.js, sisanya untuk isian form.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
  async redirects() {
    return [
      { source: "/user/orders", destination: "/user", permanent: false },
      { source: "/user/order/:id", destination: "/template/:id", permanent: false },
      { source: "/profile", destination: "/user/profile", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
