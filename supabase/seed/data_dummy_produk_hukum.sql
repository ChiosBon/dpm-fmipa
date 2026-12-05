-- PERINGATAN: File ini hanya berisi data contoh (dummy) untuk pengujian Produk Hukum.
-- JANGAN dibiarkan di database produksi. Hapus memakai supabase/seed/hapus_dummy.sql sebelum rilis.
--
-- Urutan pemakaian:
-- 1. Unggah 4 berkas PDF contoh dari supabase/seed/pdf-contoh/ ke bucket dokumen-hukum
--    di dasbor Supabase (Storage), langsung di akar bucket tanpa folder:
--    - contoh-peraturan.pdf
--    - contoh-undang-undang.pdf
--    - contoh-ketetapan.pdf
--    - contoh-keputusan.pdf
-- 2. Setelah 4 berkas PDF terunggah, baru jalankan file SQL ini di Supabase SQL Editor.

begin;

-- Hapus data dummy produk hukum lama terlebih dahulu agar skrip aman dijalankan ulang.
delete from public.produk_hukum
where judul like '%(Dummy)';

insert into public.produk_hukum (judul, nomor, jenis, tahun, file_url)
values
  (
    'Peraturan Contoh Tata Kelola Arsip Pengujian Website (Dummy)',
    '01/PER/CONTOH/2026',
    'peraturan',
    2026,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-peraturan.pdf'
  ),
  (
    'Undang-Undang Contoh Pengujian Tiga Halaman Pembaca Dokumen (Dummy)',
    '02/UU/CONTOH/2026',
    'undang_undang',
    2026,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-undang-undang.pdf'
  ),
  (
    'Ketetapan Contoh dengan Judul Sangat Panjang untuk Menguji Pemotongan Baris dan Kerapian Tata Letak Kartu Dokumen di Layar Ponsel Maupun Layar Lebar (Dummy)',
    '03/TAP/CONTOH/2025',
    'ketetapan',
    2025,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-ketetapan.pdf'
  ),
  (
    'Keputusan Contoh Pengujian Nomor Dokumen Sangat Panjang (Dummy)',
    'NOMOR-004/KEP-CONTOH-PENGUJIAN-TEKS-NOMOR-PANJANG/ARSIP-SEMENTARA/XII/2025',
    'keputusan',
    2025,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-keputusan.pdf'
  ),
  (
    'Peraturan Contoh Mekanisme Pengujian Filter Tahun Bersama (Dummy)',
    '05/PER/CONTOH/2025',
    'peraturan',
    2025,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-peraturan.pdf'
  ),
  (
    'Undang-Undang Contoh Pengujian Pencarian Kata Kunci (Dummy)',
    '06/UU/CONTOH/2024',
    'undang_undang',
    2024,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-undang-undang.pdf'
  ),
  (
    'Ketetapan Contoh Pengujian Arsip Tahun Menengah (Dummy)',
    '07/TAP/CONTOH/2024',
    'ketetapan',
    2024,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-ketetapan.pdf'
  ),
  (
    'Keputusan Contoh Pengujian Daftar Urut Menurun (Dummy)',
    '08/KEP/CONTOH/2023',
    'keputusan',
    2023,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-keputusan.pdf'
  ),
  (
    'Peraturan Contoh Pengujian Unduhan Berkas PDF (Dummy)',
    '09/PER/CONTOH/2023',
    'peraturan',
    2023,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-peraturan.pdf'
  ),
  (
    'Ketetapan Contoh Arsip Tahun Awal Pengujian (Dummy)',
    '10/TAP/CONTOH/2022',
    'ketetapan',
    2022,
    'https://tlzydfnjhcicjoctewqr.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-ketetapan.pdf'
  );

commit;
