-- Cara pakai di Supabase SQL Editor:
-- 1. Pastikan migrasi 0001, 0002, 0003 sudah dijalankan dan akun admin sudah dimasukkan ke public.admin_pengguna.
-- 2. Ganti GANTI_UUID_ADMIN di Skenario 2 dengan User UID akun admin dari menu Authentication -> Users.
-- 3. Jalankan seluruh file ini. Semua skenario dibungkus transaksi begin ... rollback sehingga tidak ada perubahan yang tersimpan.
-- 4. Buka tab Messages / Results untuk membaca setiap baris NOTICE.

-- Skenario 1: pengguna login biasa (bukan admin).
-- Harapan: semua insert (pengumuman, anggota, produk_hukum, storage.objects) ditolak (error 42501); update dan delete mengubah 0 baris.
begin;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);

do $$
declare
  v_jumlah integer;
begin
  raise notice '--- Skenario 1: pengguna biasa (bukan admin) ---';

  begin
    insert into public.pengumuman (judul, slug, isi)
    values ('Uji Non-Admin', 'uji-non-admin-rls', '<p>Uji</p>');
    raise notice 'GAGAL: insert pengumuman seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert pengumuman ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    insert into public.anggota (nama, jabatan, komisi)
    values ('Uji Non-Admin', 'anggota_komisi', 1);
    raise notice 'GAGAL: insert anggota seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert anggota ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    insert into public.produk_hukum (judul, nomor, jenis, tahun, file_url)
    values ('Uji Non-Admin', '00/UJI/2026', 'peraturan', 2026, 'https://example.invalid/uji.pdf');
    raise notice 'GAGAL: insert produk_hukum seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert produk_hukum ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    update public.pengumuman set judul = judul where true;
    get diagnostics v_jumlah = row_count;
    raise notice 'CEK: update pengumuman mengubah % baris (harapan: 0)', v_jumlah;
  exception when others then
    raise notice 'LULUS: update pengumuman ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    delete from public.pengumuman where true;
    get diagnostics v_jumlah = row_count;
    raise notice 'CEK: delete pengumuman menghapus % baris (harapan: 0)', v_jumlah;
  exception when others then
    raise notice 'LULUS: delete pengumuman ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    update public.anggota set nama = nama where true;
    get diagnostics v_jumlah = row_count;
    raise notice 'CEK: update anggota mengubah % baris (harapan: 0)', v_jumlah;
  exception when others then
    raise notice 'LULUS: update anggota ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    delete from public.anggota where true;
    get diagnostics v_jumlah = row_count;
    raise notice 'CEK: delete anggota menghapus % baris (harapan: 0)', v_jumlah;
  exception when others then
    raise notice 'LULUS: delete anggota ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    update public.produk_hukum set judul = judul where true;
    get diagnostics v_jumlah = row_count;
    raise notice 'CEK: update produk_hukum mengubah % baris (harapan: 0)', v_jumlah;
  exception when others then
    raise notice 'LULUS: update produk_hukum ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    delete from public.produk_hukum where true;
    get diagnostics v_jumlah = row_count;
    raise notice 'CEK: delete produk_hukum menghapus % baris (harapan: 0)', v_jumlah;
  exception when others then
    raise notice 'LULUS: delete produk_hukum ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    insert into storage.objects (bucket_id, name)
    values ('foto-anggota', 'uji-rls-bukan-admin.jpg');
    raise notice 'GAGAL: insert storage.objects (foto-anggota) seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert storage.objects ditolak (% / %)', sqlstate, sqlerrm;
  end;
end $$;
rollback;

-- Skenario 2: akun admin yang terdaftar di public.admin_pengguna.
-- Harapan: insert pengumuman berhasil (lalu langsung dibatalkan oleh rollback).
begin;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"GANTI_UUID_ADMIN","role":"authenticated"}',
  true
);

do $$
declare
  v_klaim text;
begin
  raise notice '--- Skenario 2: akun admin ---';
  v_klaim := current_setting('request.jwt.claims', true);

  if v_klaim like '%GANTI_UUID_ADMIN%' then
    raise notice 'LEWATI: ganti GANTI_UUID_ADMIN dengan User UID akun admin lalu jalankan ulang file ini.';
    return;
  end if;

  begin
    insert into public.pengumuman (judul, slug, isi)
    values ('Uji RLS Admin Sementara', 'uji-rls-admin-sementara-rollback', '<p>Uji sementara</p>');
    raise notice 'LULUS: insert pengumuman oleh admin berhasil (dibatalkan rollback).';
  exception when others then
    raise notice 'GAGAL: insert pengumuman oleh admin ditolak (% / %)', sqlstate, sqlerrm;
  end;
end $$;
rollback;

-- Skenario 3: pengguna anonim (anon).
-- Harapan: semua insert ditolak (error 42501).
begin;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

do $$
begin
  raise notice '--- Skenario 3: pengguna anon ---';

  begin
    insert into public.pengumuman (judul, slug, isi)
    values ('Uji Anon', 'uji-anon-rls', '<p>Uji</p>');
    raise notice 'GAGAL: insert pengumuman oleh anon seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert pengumuman oleh anon ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    insert into public.anggota (nama, jabatan, komisi)
    values ('Uji Anon', 'anggota_komisi', 1);
    raise notice 'GAGAL: insert anggota oleh anon seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert anggota oleh anon ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    insert into public.produk_hukum (judul, nomor, jenis, tahun, file_url)
    values ('Uji Anon', '00/UJI/2026', 'peraturan', 2026, 'https://example.invalid/uji.pdf');
    raise notice 'GAGAL: insert produk_hukum oleh anon seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert produk_hukum oleh anon ditolak (% / %)', sqlstate, sqlerrm;
  end;

  begin
    insert into storage.objects (bucket_id, name)
    values ('foto-anggota', 'uji-rls-anon.jpg');
    raise notice 'GAGAL: insert storage.objects oleh anon seharusnya ditolak.';
  exception when others then
    raise notice 'LULUS: insert storage.objects oleh anon ditolak (% / %)', sqlstate, sqlerrm;
  end;
end $$;
rollback;
