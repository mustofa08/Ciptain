const MESSAGES = {
  invalid_credentials: "Email atau password salah.",
  email_not_confirmed: "Email belum diverifikasi. Buka link verifikasi di emailmu dulu.",
  user_already_exists: "Email ini sudah terdaftar. Silakan masuk.",
  email_exists: "Email ini sudah terdaftar. Silakan masuk.",
  weak_password: "Password terlalu lemah. Pakai minimal 6 karakter yang sulit ditebak.",
  same_password: "Password baru harus berbeda dari yang lama.",
  over_email_send_rate_limit: "Terlalu banyak permintaan email. Coba lagi nanti.",
  over_request_rate_limit: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
  email_address_invalid: "Alamat email tidak valid.",
};

export function authErrorMessage(error) {
  if (error?.name === "AuthRetryableFetchError") {
    return "Tidak bisa terhubung ke server. Periksa internetmu.";
  }
  return MESSAGES[error?.code] || "Terjadi kesalahan. Coba lagi nanti.";
}
