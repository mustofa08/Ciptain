const PAGE_SIZE = 1000;

/**
 * Mengambil semua baris. Supabase membatasi satu permintaan 1.000 baris, jadi
 * total pendapatan akan salah kalau hanya mengambil sekali.
 */
export async function fetchAll(buildQuery) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await buildQuery().range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}

/** Menjalankan insert/upload dan melempar error kalau gagal. */
export async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/**
 * Menjalankan update/delete. Aturan akses Supabase bisa menolak perubahan tanpa
 * mengirim error, jadi pastikan memang ada baris yang berubah.
 */
export async function mutate(query) {
  const rows = await run(query.select());
  if (!rows?.length) {
    throw new Error("Tidak ada data yang berubah. Periksa izin akunmu.");
  }
  return rows;
}
