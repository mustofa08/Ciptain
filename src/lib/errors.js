/** Kesalahan yang pesannya aman ditampilkan ke pengguna. */
export class UserError extends Error {}

/**
 * Menjalankan isi server action. Hasilnya { data } atau { error: pesan }, karena
 * Next.js menyembunyikan isi error yang dilempar saat online.
 */
export async function run(task) {
  try {
    return { data: (await task()) ?? null };
  } catch (err) {
    if (err instanceof UserError) return { error: err.message };
    console.error(err);
    return { error: "Terjadi kesalahan di server. Coba lagi sebentar." };
  }
}

/** Kode error Postgres. Drizzle membungkus error aslinya di `cause`. */
export const pgCode = (err) => err?.cause?.code ?? err?.code;
