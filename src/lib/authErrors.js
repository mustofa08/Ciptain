const MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: "Email atau password salah.",
  EMAIL_NOT_VERIFIED: "Email belum diverifikasi. Link baru sudah dikirim ke emailmu.",
  USER_ALREADY_EXISTS: "Email ini sudah terdaftar. Silakan masuk.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Email ini sudah terdaftar. Silakan masuk.",
  PASSWORD_TOO_SHORT: "Password minimal 8 karakter.",
  PASSWORD_TOO_LONG: "Password terlalu panjang.",
  INVALID_PASSWORD: "Password sekarang salah.",
  INVALID_EMAIL: "Alamat email tidak valid.",
  INVALID_PHONE: "Nomor WhatsApp tidak valid. Contoh: 081234567890.",
  INVALID_NAME: "Nama wajib diisi.",
  INVALID_TOKEN: "Link sudah tidak berlaku. Minta link baru.",
};

export function authErrorMessage(error) {
  if (error?.status === 429) return "Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.";
  if (!error?.status) return "Tidak bisa terhubung ke server. Periksa internetmu.";
  return MESSAGES[error.code] || "Terjadi kesalahan. Coba lagi nanti.";
}
