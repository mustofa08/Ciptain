-- Pengaman data Ciptain.
-- Jalankan di Supabase: SQL Editor > New query > tempel semua > Run.
-- Aman dijalankan ulang. Tidak menghapus atau mengubah data yang sudah ada.
--
-- Kunci "anon" ada di kode website, jadi siapa pun bisa mengirim permintaan
-- langsung ke database tanpa lewat tampilan toko. Karena itu harga dan peran
-- harus dijaga di database, bukan hanya di halaman web.

begin;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id::text = auth.uid()::text and role::text = 'admin'
  );
$$;

-- 1. Pengguna biasa tidak bisa menjadikan dirinya admin.
create or replace function public.jaga_peran_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- auth.uid() kosong berarti dari dashboard Supabase atau trigger pendaftaran.
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.role := 'user';
  elsif new.role is distinct from old.role then
    raise exception 'Hanya admin yang bisa mengubah peran';
  end if;
  return new;
end;
$$;

drop trigger if exists jaga_peran_profil on public.profiles;
create trigger jaga_peran_profil
  before insert or update on public.profiles
  for each row execute function public.jaga_peran_profil();

-- 2. Harga, nama template, dan status pesanan baru diambil dari database.
create or replace function public.jaga_pesanan_baru()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  t record;
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') or public.is_admin() then
    return new;
  end if;
  if auth.uid() is null then
    raise exception 'Masuk dulu sebelum memesan';
  end if;
  select name, price into t from public.templates where id::text = new.template_id::text;
  if not found then
    raise exception 'Template tidak ditemukan';
  end if;
  new.user_id := auth.uid();
  new.template_name := t.name;
  new.price := t.price;
  new.status := 'Menunggu Pembayaran';
  return new;
end;
$$;

drop trigger if exists jaga_pesanan_baru on public.orders;
create trigger jaga_pesanan_baru
  before insert on public.orders
  for each row execute function public.jaga_pesanan_baru();

-- 3. Pembeli bisa melihat pesanannya sendiri dan mengubah profilnya sendiri.
drop policy if exists "Pembeli melihat pesanannya" on public.orders;
create policy "Pembeli melihat pesanannya" on public.orders
  for select to authenticated
  using (user_id::text = auth.uid()::text);

drop policy if exists "Pengguna mengubah profilnya" on public.profiles;
create policy "Pengguna mengubah profilnya" on public.profiles
  for update to authenticated
  using (id::text = auth.uid()::text)
  with check (id::text = auth.uid()::text);

commit;

-- Pemeriksaan: kolom rls_aktif harus true untuk semua tabel, dan daftar aturan
-- tidak boleh mengizinkan orang luar membaca profiles atau orders milik orang lain.
select
  c.relname as tabel,
  c.relrowsecurity as rls_aktif,
  p.policyname as aturan,
  p.cmd as untuk,
  p.roles as peran,
  p.qual as syarat_baca,
  p.with_check as syarat_tulis
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.relkind = 'r'
order by c.relname, p.policyname;
