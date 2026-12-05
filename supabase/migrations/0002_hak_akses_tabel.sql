-- File ini mencatat hak akses tabel yang sudah dijalankan manual di Supabase SQL Editor.
-- Aman dijalankan ulang (idempoten) dan perlu dijalankan di database baru setelah 0001_skema_awal.sql.

-- Izinkan role publik dan terautentikasi mengakses skema public.
grant usage on schema public to anon, authenticated;

-- Izinkan pembacaan ketiga tabel utama untuk semua pengunjung dan admin.
grant select on public.pengumuman, public.anggota, public.produk_hukum
  to anon, authenticated;

-- Izinkan tambah, ubah, dan hapus hanya untuk role terautentikasi.
grant insert, update, delete on public.pengumuman, public.anggota, public.produk_hukum
  to authenticated;

-- Cabut hak tingkat lanjut yang tidak diperlukan oleh aplikasi.
revoke truncate, references, trigger
  on public.pengumuman, public.anggota, public.produk_hukum
  from anon, authenticated;

-- Pastikan role publik tidak memiliki izin tulis pada ketiga tabel.
revoke insert, update, delete
  on public.pengumuman, public.anggota, public.produk_hukum
  from anon;
