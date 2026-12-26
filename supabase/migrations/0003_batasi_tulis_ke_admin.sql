-- Tujuan: membatasi aturan tulis tabel utama dan Storage hanya untuk akun yang terdaftar di public.admin_pengguna, bukan semua pengguna yang login.
-- Urutan pakai: jalankan setelah 0001_skema_awal.sql dan 0002_hak_akses_tabel.sql, lalu tambahkan akun admin memakai perintah di komentar akhir file ini.
-- File ini aman dijalankan ulang.

-- Tabel daftar akun admin; RLS aktif tanpa policy agar tidak bisa dibaca atau diubah lewat API publik maupun pengguna login.
create table if not exists public.admin_pengguna (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dibuat_pada timestamptz not null default now()
);

alter table public.admin_pengguna enable row level security;

revoke all on table public.admin_pengguna from public, anon, authenticated;

-- Fungsi pengecekan admin; memakai security definer dan search_path kosong agar hanya membaca public.admin_pengguna dengan aman.
create or replace function public.adalah_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_pengguna
    where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.adalah_admin() from public, anon;
grant execute on function public.adalah_admin() to authenticated;

-- Policy tulis tabel pengumuman (policy select tidak diubah).
drop policy if exists "Pengumuman dapat ditambah pengguna terautentikasi" on public.pengumuman;
drop policy if exists "Pengumuman hanya dapat ditambah admin" on public.pengumuman;
create policy "Pengumuman hanya dapat ditambah admin"
  on public.pengumuman
  for insert
  to authenticated
  with check (public.adalah_admin());

drop policy if exists "Pengumuman dapat diubah pengguna terautentikasi" on public.pengumuman;
drop policy if exists "Pengumuman hanya dapat diubah admin" on public.pengumuman;
create policy "Pengumuman hanya dapat diubah admin"
  on public.pengumuman
  for update
  to authenticated
  using (public.adalah_admin())
  with check (public.adalah_admin());

drop policy if exists "Pengumuman dapat dihapus pengguna terautentikasi" on public.pengumuman;
drop policy if exists "Pengumuman hanya dapat dihapus admin" on public.pengumuman;
create policy "Pengumuman hanya dapat dihapus admin"
  on public.pengumuman
  for delete
  to authenticated
  using (public.adalah_admin());

-- Policy tulis tabel anggota (policy select tidak diubah).
drop policy if exists "Anggota dapat ditambah pengguna terautentikasi" on public.anggota;
drop policy if exists "Anggota hanya dapat ditambah admin" on public.anggota;
create policy "Anggota hanya dapat ditambah admin"
  on public.anggota
  for insert
  to authenticated
  with check (public.adalah_admin());

drop policy if exists "Anggota dapat diubah pengguna terautentikasi" on public.anggota;
drop policy if exists "Anggota hanya dapat diubah admin" on public.anggota;
create policy "Anggota hanya dapat diubah admin"
  on public.anggota
  for update
  to authenticated
  using (public.adalah_admin())
  with check (public.adalah_admin());

drop policy if exists "Anggota dapat dihapus pengguna terautentikasi" on public.anggota;
drop policy if exists "Anggota hanya dapat dihapus admin" on public.anggota;
create policy "Anggota hanya dapat dihapus admin"
  on public.anggota
  for delete
  to authenticated
  using (public.adalah_admin());

-- Policy tulis tabel produk_hukum (policy select tidak diubah).
drop policy if exists "Produk hukum dapat ditambah pengguna terautentikasi" on public.produk_hukum;
drop policy if exists "Produk hukum hanya dapat ditambah admin" on public.produk_hukum;
create policy "Produk hukum hanya dapat ditambah admin"
  on public.produk_hukum
  for insert
  to authenticated
  with check (public.adalah_admin());

drop policy if exists "Produk hukum dapat diubah pengguna terautentikasi" on public.produk_hukum;
drop policy if exists "Produk hukum hanya dapat diubah admin" on public.produk_hukum;
create policy "Produk hukum hanya dapat diubah admin"
  on public.produk_hukum
  for update
  to authenticated
  using (public.adalah_admin())
  with check (public.adalah_admin());

drop policy if exists "Produk hukum dapat dihapus pengguna terautentikasi" on public.produk_hukum;
drop policy if exists "Produk hukum hanya dapat dihapus admin" on public.produk_hukum;
create policy "Produk hukum hanya dapat dihapus admin"
  on public.produk_hukum
  for delete
  to authenticated
  using (public.adalah_admin());

-- Policy tulis storage.objects (policy select tidak diubah; jangan menjalankan alter table pada storage.objects).
drop policy if exists "Berkas publik dapat diunggah pengguna terautentikasi" on storage.objects;
drop policy if exists "Berkas publik hanya dapat diunggah admin" on storage.objects;
create policy "Berkas publik hanya dapat diunggah admin"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
    and public.adalah_admin()
  );

drop policy if exists "Berkas publik dapat diubah pengguna terautentikasi" on storage.objects;
drop policy if exists "Berkas publik hanya dapat diubah admin" on storage.objects;
create policy "Berkas publik hanya dapat diubah admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
    and public.adalah_admin()
  )
  with check (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
    and public.adalah_admin()
  );

drop policy if exists "Berkas publik dapat dihapus pengguna terautentikasi" on storage.objects;
drop policy if exists "Berkas publik hanya dapat dihapus admin" on storage.objects;
create policy "Berkas publik hanya dapat dihapus admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
    and public.adalah_admin()
  );

-- Jalankan perintah berikut secara terpisah di SQL Editor setelah file ini untuk mendaftarkan akun admin:
-- insert into public.admin_pengguna (user_id) select id from auth.users where email = 'GANTI_DENGAN_EMAIL_ADMIN' on conflict do nothing;
