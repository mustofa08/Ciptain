# Ciptain

Toko template undangan digital dan portofolio. Dibuat dengan Next.js, Tailwind CSS, dan PostgreSQL (Neon).

## Menjalankan di komputer

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa akun apa pun, Ciptain memakai database lokal di folder `.data` dan mengisinya dengan template contoh. Akun admin contoh ada di `.env.local`, di baris `ADMIN_EMAIL` dan `ADMIN_PASSWORD`.

Kalau ingin mulai dari awal, hentikan Ciptain, hapus folder `.data`, lalu jalankan lagi.

## Menghubungkan Neon

1. Buat project di https://console.neon.tech. Pilih region Singapore, karena dekat dan mendukung penyimpanan gambar.
2. Klik **Connect**, salin connection string, lalu tempel ke `DATABASE_URL` di `.env.local`.
3. Untuk gambar, buat bucket bernama `ciptain` dan kredensialnya di Neon Object Storage, lalu isi baris `AWS_*`. Tanpa ini, gambar tetap disimpan di komputer.
4. Jalankan `npm run db:migrate` untuk membuat tabelnya.
5. Jalankan `npm run dev`, daftar lewat halaman toko, lalu jadikan akun itu admin dengan `npm run admin -- email@kamu.com`.

Jangan pernah menyimpan `.env.local` ke GitHub atau membagikannya.

## Saat online

Isi semua baris di `.env.example` pada pengaturan server, termasuk `BETTER_AUTH_URL` (alamat toko), `BETTER_AUTH_SECRET` yang baru, dan `RESEND_API_KEY` supaya email lupa password dan verifikasi terkirim.

## Perintah lain

| Perintah | Guna |
|---|---|
| `npm test` | Uji fungsi harga, nomor HP, dan pengaman isian |
| `npm run lint` | Periksa kode |
| `npm run build` | Buat versi untuk server |
| `npm run db:generate` | Buat file migrasi setelah mengubah `src/db/schema.js` |

## Susunan kode

- `src/app`: halaman toko, akun pembeli, dan admin
- `src/components`: tampilan
- `src/actions`: perubahan data. Izin dan isian selalu diperiksa di sini
- `src/lib`: login, gambar, format, dan pembacaan data
- `src/db` dan `drizzle`: susunan tabel dan migrasinya
- `tailwind.config.cjs` dan `src/app/globals.css`: warna, tombol, dan kolom isian
