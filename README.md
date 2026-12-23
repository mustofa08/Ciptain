# Ciptain

Toko template undangan digital dan portofolio. Dibuat dengan React, Vite, Tailwind CSS, dan Supabase.

## Menjalankan

```bash
npm install
npm run dev
```

Alamat dan kunci Supabase dibaca dari file `.env` (`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`).

## Pengaturan Supabase

1. Jalankan `supabase/pengaman.sql` di SQL Editor. Isinya menjaga supaya pembeli tidak bisa mengubah harga pesanan atau menjadikan dirinya admin.
2. Di Authentication > URL Configuration, tambahkan `https://alamat-toko/login` dan `https://alamat-toko/reset-password` ke Redirect URLs. Tanpa ini, link lupa password tidak membuka halaman yang benar.

## Susunan kode

- `src/pages`: halaman toko, akun pembeli, dan admin
- `src/components`: bagian tampilan yang dipakai bersama
- `src/hooks`: data login, template, dan favorit
- `src/lib`: format harga dan nomor HP, gambar, dan akses database
- `tailwind.config.cjs` dan `src/index.css`: warna, tombol, dan kolom isian
