/** Memanggil server action. Internet putus dibalas sebagai pesan, bukan error. */
export async function callAction(action, ...args) {
  try {
    return await action(...args);
  } catch (err) {
    console.error(err);
    return { error: "Tidak bisa terhubung ke server. Periksa internetmu, lalu coba lagi." };
  }
}
