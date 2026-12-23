# Ciptain

Undangan pernikahan digital yang diisi sendiri oleh pembeli. Dibuat dengan Next.js, Tailwind CSS, dan PostgreSQL (Neon).

## Menjalankan di komputer

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa akun apa pun, Ciptain memakai database lokal di folder `.data` dan mengisinya dengan tiga template dan tiga paket. Akun admin contoh ada di `.env.local`, di baris `ADMIN_EMAIL` dan `ADMIN_PASSWORD`.

Kalau ingin mulai dari awal, hentikan Ciptain, hapus folder `.data`, lalu jalankan lagi.

## Alurnya

1. Pembeli memilih template, mengisi data acara, dan melihat pratinjau bertanda air tanpa login.
2. Setelah masuk, undangan tersimpan sebagai **Draf**. Pembeli memilih paket, lalu menekan **Pesan lewat WhatsApp** (**Menunggu bayar**).
3. Admin mencocokkan mutasi, lalu memilih **Verifikasi** atau **Tolak** di `/admin/orders`. Setelah diverifikasi, undangan **Aktif**.
4. Pembeli menempel daftar tamu dan mengirim link tiap tamu lewat WhatsApp. Tamu mengisi kehadiran dan ucapan dari link itu.
5. Undangan **Berakhir** setelah masa aktif paketnya lewat, dihitung dari tanggal acara.

Link tamu dari `localhost` hanya bisa dibuka di komputer yang sama.

## Menghubungkan Neon

1. Buat project di https://console.neon.tech. Pilih region Singapore, karena dekat dan mendukung penyimpanan gambar.
2. Klik **Connect**, salin connection string, lalu tempel ke `DATABASE_URL` di `.env.local`.
3. Untuk gambar, buat bucket bernama `ciptain` dan kredensialnya di Neon Object Storage, lalu isi baris `AWS_*`. Tanpa ini, gambar tetap disimpan di komputer.
4. Jalankan `npm run db:migrate` untuk membuat tabelnya.
5. Jalankan `npm run dev`, daftar lewat halaman toko, lalu jadikan akun itu admin dengan `npm run admin -- email@kamu.com`.

Jangan pernah menyimpan `.env.local` ke GitHub atau membagikannya.

## Masuk dengan Google

1. Buka https://console.cloud.google.com/auth/clients, lalu buat project. Kalau diminta, isi nama aplikasi (Ciptain) dan email, dan pilih **External**.
2. Tekan **Create client**, pilih **Web application**.
3. Di **Authorized redirect URIs**, isi `http://localhost:3000/api/auth/callback/google`. Saat online, tambahkan juga `https://alamat-tokomu/api/auth/callback/google`.
4. Salin Client ID dan Client Secret ke `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di `.env.local`, lalu jalankan ulang Ciptain.

Ciptain hanya meminta nama dan email, jadi tidak perlu verifikasi khusus dari Google untuk mencobanya. Sebelum dibuka untuk pembeli, tekan **Publish app** di menu **Audience**.

## Saat online

Isi semua baris di `.env.example` pada pengaturan server, termasuk `BETTER_AUTH_URL` (alamat toko), `BETTER_AUTH_SECRET` yang baru, dan `RESEND_API_KEY` supaya email lupa password dan verifikasi terkirim.

## Perintah lain

| Perintah | Guna |
|---|---|
| `npm test` | Uji isi undangan, daftar tamu, masa aktif, harga, dan pengaman isian |
| `npm run lint` | Periksa kode |
| `npm run build` | Buat versi untuk server |
| `npm run db:generate` | Buat file migrasi setelah mengubah `src/db/schema.js` |

## Susunan kode

- `src/app`: halaman toko, akun pembeli, dan admin
- `src/components`: tampilan
- `src/components/undangan` dan `src/lib/desain.js`: desain undangan dan warnanya
- `src/actions`: perubahan data. Izin dan isian selalu diperiksa di sini
- `src/lib`: login, gambar, format, dan pembacaan data
- `src/db` dan `drizzle`: susunan tabel dan migrasinya
- `tailwind.config.cjs` dan `src/app/globals.css`: warna, tombol, dan kolom isian
