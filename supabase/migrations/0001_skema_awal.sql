-- Skema awal database dan aturan akses untuk website DPM FMIPA.
-- Dijalankan di Supabase SQL Editor (PostgreSQL).

-- ============================================================================
-- 1. Tabel utama
-- ============================================================================

-- Tabel pengumuman yang langsung tampil di website publik.
create table public.pengumuman (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  slug text not null unique,
  isi text not null,
  gambar_url text,
  tanggal date not null default current_date,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now()
);

-- Tabel data anggota DPM FMIPA beserta aturan jabatan dan komisi.
create table public.anggota (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  jabatan text not null,
  komisi smallint,
  foto_url text,
  urutan integer not null default 0,
  dibuat_pada timestamptz not null default now(),
  constraint anggota_jabatan_check check (
    jabatan in ('ketua', 'sekretaris', 'bendahara', 'ketua_komisi', 'anggota_komisi')
  ),
  constraint anggota_komisi_rentang_check check (
    komisi is null or komisi between 1 and 4
  ),
  constraint anggota_komisi_sesuai_jabatan_check check (
    (jabatan in ('ketua_komisi', 'anggota_komisi') and komisi is not null)
    or
    (jabatan in ('ketua', 'sekretaris', 'bendahara') and komisi is null)
  )
);

-- Tabel arsip produk hukum yang diterbitkan DPM FMIPA.
create table public.produk_hukum (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  nomor text not null,
  jenis text not null,
  tahun smallint not null,
  file_url text not null,
  dibuat_pada timestamptz not null default now(),
  constraint produk_hukum_jenis_check check (
    jenis in ('peraturan', 'undang_undang', 'ketetapan', 'keputusan')
  ),
  constraint produk_hukum_tahun_check check (
    tahun between 1900 and 2100
  )
);

-- ============================================================================
-- 2. Fungsi dan trigger pembaruan waktu
-- ============================================================================

-- Mengisi kolom diperbarui_pada dengan waktu saat ini setiap kali baris diubah.
create or replace function public.set_diperbarui_pada()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.diperbarui_pada = now();
  return new;
end;
$$;

-- Trigger otomatis sebelum pembaruan baris pada tabel pengumuman.
create trigger trg_pengumuman_diperbarui_pada
  before update on public.pengumuman
  for each row
  execute function public.set_diperbarui_pada();

-- ============================================================================
-- 3. Indeks pencarian dan pengurutan
-- ============================================================================

-- Indeks untuk menampilkan daftar pengumuman terbaru lebih cepat.
create index idx_pengumuman_tanggal
  on public.pengumuman (tanggal desc);

-- Indeks untuk menyaring dan mengurutkan anggota berdasarkan struktur organisasi.
create index idx_anggota_jabatan_komisi_urutan
  on public.anggota (jabatan, komisi, urutan);

-- Indeks untuk menyortir dan memfilter arsip produk hukum.
create index idx_produk_hukum_tahun
  on public.produk_hukum (tahun desc);

create index idx_produk_hukum_jenis
  on public.produk_hukum (jenis);

-- ============================================================================
-- 4. Row Level Security (RLS) dan policy tabel
-- ============================================================================

-- Mengaktifkan RLS pada ketiga tabel utama.
alter table public.pengumuman enable row level security;
alter table public.anggota enable row level security;
alter table public.produk_hukum enable row level security;

-- Policy untuk tabel pengumuman.
create policy "Pengumuman dapat dibaca semua orang"
  on public.pengumuman
  for select
  to anon, authenticated
  using (true);

create policy "Pengumuman dapat ditambah pengguna terautentikasi"
  on public.pengumuman
  for insert
  to authenticated
  with check (true);

create policy "Pengumuman dapat diubah pengguna terautentikasi"
  on public.pengumuman
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Pengumuman dapat dihapus pengguna terautentikasi"
  on public.pengumuman
  for delete
  to authenticated
  using (true);

-- Policy untuk tabel anggota.
create policy "Anggota dapat dibaca semua orang"
  on public.anggota
  for select
  to anon, authenticated
  using (true);

create policy "Anggota dapat ditambah pengguna terautentikasi"
  on public.anggota
  for insert
  to authenticated
  with check (true);

create policy "Anggota dapat diubah pengguna terautentikasi"
  on public.anggota
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Anggota dapat dihapus pengguna terautentikasi"
  on public.anggota
  for delete
  to authenticated
  using (true);

-- Policy untuk tabel produk_hukum.
create policy "Produk hukum dapat dibaca semua orang"
  on public.produk_hukum
  for select
  to anon, authenticated
  using (true);

create policy "Produk hukum dapat ditambah pengguna terautentikasi"
  on public.produk_hukum
  for insert
  to authenticated
  with check (true);

create policy "Produk hukum dapat diubah pengguna terautentikasi"
  on public.produk_hukum
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Produk hukum dapat dihapus pengguna terautentikasi"
  on public.produk_hukum
  for delete
  to authenticated
  using (true);

-- ============================================================================
-- 5. Bucket Supabase Storage
-- ============================================================================

-- Membuat tiga bucket publik untuk foto anggota, gambar pengumuman, dan PDF produk hukum.
-- Batas ukuran berkas menggunakan byte: 2 MB = 2097152 byte, 10 MB = 10485760 byte.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'foto-anggota',
    'foto-anggota',
    true,
    2097152,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'gambar-pengumuman',
    'gambar-pengumuman',
    true,
    2097152,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'dokumen-hukum',
    'dokumen-hukum',
    true,
    10485760,
    array['application/pdf']
  )
on conflict (id) do nothing;

-- ============================================================================
-- 6. Policy akses pada storage.objects
-- ============================================================================

-- Aturan baca publik dan kelola khusus pengguna terautentikasi untuk ketiga bucket.
create policy "Berkas publik dapat dibaca semua orang"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
  );

create policy "Berkas publik dapat diunggah pengguna terautentikasi"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
  );

create policy "Berkas publik dapat diubah pengguna terautentikasi"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
  )
  with check (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
  );

create policy "Berkas publik dapat dihapus pengguna terautentikasi"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('foto-anggota', 'gambar-pengumuman', 'dokumen-hukum')
  );
