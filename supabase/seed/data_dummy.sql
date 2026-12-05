-- PERINGATAN: File ini hanya berisi data contoh (dummy) untuk pengujian pengembangan.
-- Hapus seluruh data contoh ini dengan supabase/seed/hapus_dummy.sql sebelum rilis.

begin;

-- Bersihkan data dummy lama terlebih dahulu agar skrip ini aman dijalankan ulang.
delete from public.anggota
where nama like '%(Dummy)';

delete from public.pengumuman
where slug like 'dummy-%';

-- Data contoh anggota: 3 pimpinan inti dan 4 komisi (masing-masing 1 ketua komisi + 4 anggota komisi).
insert into public.anggota (nama, jabatan, komisi, foto_url, urutan)
values
  ('Ketua DPM (Dummy)', 'ketua', null, null, 1),
  ('Sekretaris DPM (Dummy)', 'sekretaris', null, null, 2),
  ('Bendahara DPM (Dummy)', 'bendahara', null, null, 3),

  ('Ketua Komisi I (Dummy)', 'ketua_komisi', 1, null, 1),
  ('Anggota Komisi I - 1 (Dummy)', 'anggota_komisi', 1, null, 1),
  ('Anggota Komisi I - 2 (Dummy)', 'anggota_komisi', 1, null, 2),
  ('Anggota Komisi I - 3 (Dummy)', 'anggota_komisi', 1, null, 3),
  ('Anggota Komisi I - 4 (Dummy)', 'anggota_komisi', 1, null, 4),

  ('Ketua Komisi II (Dummy)', 'ketua_komisi', 2, null, 1),
  ('Anggota Komisi II - 1 (Dummy)', 'anggota_komisi', 2, null, 1),
  ('Anggota Komisi II - 2 (Dummy)', 'anggota_komisi', 2, null, 2),
  ('Anggota Komisi II - 3 (Dummy)', 'anggota_komisi', 2, null, 3),
  ('Anggota Komisi II - 4 (Dummy)', 'anggota_komisi', 2, null, 4),

  ('Ketua Komisi III (Dummy)', 'ketua_komisi', 3, null, 1),
  ('Anggota Komisi III - 1 (Dummy)', 'anggota_komisi', 3, null, 1),
  ('Anggota Komisi III - 2 (Dummy)', 'anggota_komisi', 3, null, 2),
  ('Anggota Komisi III - 3 (Dummy)', 'anggota_komisi', 3, null, 3),
  ('Anggota Komisi III - 4 (Dummy)', 'anggota_komisi', 3, null, 4),

  ('Ketua Komisi IV (Dummy)', 'ketua_komisi', 4, null, 1),
  ('Anggota Komisi IV - 1 (Dummy)', 'anggota_komisi', 4, null, 1),
  ('Anggota Komisi IV - 2 (Dummy)', 'anggota_komisi', 4, null, 2),
  ('Anggota Komisi IV - 3 (Dummy)', 'anggota_komisi', 4, null, 3),
  ('Anggota Komisi IV - 4 (Dummy)', 'anggota_komisi', 4, null, 4);

-- Data contoh pengumuman: 12 entri berurutan mundur selama 2026 dengan panjang isi bervariasi.
insert into public.pengumuman (judul, slug, isi, gambar_url, tanggal)
values
  (
    'Pengumuman Contoh 01: Hasil Sidang Paripurna Akhir Tahun 2026 (Dummy)',
    'dummy-pengumuman-01',
    '<p>Dewan Perwakilan Mahasiswa FMIPA telah menyelesaikan <strong>Sidang Paripurna Akhir Tahun 2026</strong> pada akhir November di ruang sidang fakultas. Sidang dihadiri oleh seluruh pimpinan, perwakilan empat komisi, serta peninjau dari organisasi mahasiswa tingkat jurusan.</p><p>Beberapa poin utama yang disahkan dalam sidang tersebut meliputi:</p><ul><li>Evaluasi pelaksanaan program kerja lembaga eksekutif semester berjalan.</li><li>Penetapan kalender legislasi untuk persiapan masa transisi kepengurusan.</li><li>Pembaruan tata tertib penyampaian laporan pertanggungjawaban kegiatan mahasiswa.</li></ul><p>Ringkasan notulensi contoh dapat dibaca pada <a href="https://example.com">tautan lampiran sidang</a>. Mahasiswa yang ingin memberikan catatan lanjutan dapat memanfaatkan kanal MIPA Mendengar selama periode masukan dibuka.</p><p>Seluruh teks pada pengumuman ini adalah data contoh untuk menguji tampilan detail artikel panjang, paragraf bertingkat, daftar poin, dan pemotongan cuplikan pada kartu.</p>',
    null,
    '2026-11-28'
  ),
  (
    'Pengumuman Contoh 02: Pembukaan Kanal Aspirasi Semester Ganjil (Dummy)',
    'dummy-pengumuman-02',
    '<p>Kanal <strong>MIPA Mendengar</strong> kembali dibuka untuk menghimpun masukan mahasiswa terkait fasilitas perkuliahan, laboratorium, dan layanan akademik di lingkungan FMIPA.</p><p>Laporan yang masuk akan dikelompokkan oleh komisi terkait sebelum dibahas bersama pihak fakultas. Silakan kirimkan masukan melalui <a href="https://example.com">formulir aspirasi contoh</a>.</p>',
    null,
    '2026-11-14'
  ),
  (
    'Pengumuman Contoh 03: Jadwal Rapat Dengar Pendapat Komisi II (Dummy)',
    'dummy-pengumuman-03',
    '<p>Komisi II DPM FMIPA menjadwalkan Rapat Dengar Pendapat bersama perwakilan himpunan mahasiswa pada pekan pertama November.</p>',
    null,
    '2026-10-30'
  ),
  (
    'Pengumuman Contoh 04: Sosialisasi Rancangan Peraturan Pengawasan Anggaran (Dummy)',
    'dummy-pengumuman-04',
    '<p>Komisi III telah merampungkan naskah awal <strong>Rancangan Peraturan Pengawasan Anggaran Kegiatan Mahasiswa</strong>. Dokumen ini disusun untuk memperjelas alur pelaporan dana kegiatan yang dikelola organisasi mahasiswa FMIPA.</p><p>Fokus pembahasan pada draf contoh ini terdiri atas:</p><ul><li>Standar format laporan realisasi anggaran yang mudah diperiksa.</li><li>Batas waktu pengumpulan berkas setelah kegiatan selesai dilaksanakan.</li><li>Mekanisme klarifikasi jika terdapat selisih pencatatan bukti transaksi.</li></ul><p>Perwakilan organisasi mahasiswa dapat meninjau draf contoh di <a href="https://example.com">halaman dokumen contoh</a> sebelum pembahasan tingkat komisi dilanjutkan pada pertengahan bulan depan.</p>',
    null,
    '2026-10-12'
  ),
  (
    'Pengumuman Contoh 05: Laporan Kunjungan Kerja Komisi I ke Unit Layanan (Dummy)',
    'dummy-pengumuman-05',
    '<p>Komisi I melaksanakan kunjungan kerja ke beberapa unit layanan administrasi mahasiswa untuk memetakan kendala pengurusan surat keterangan aktif dan peminjaman ruang kegiatan.</p><p>Catatan lapangan dari kunjungan ini telah dirangkum menjadi bahan rapat koordinasi bersama sekretariat fakultas agar proses layanan berjalan lebih tertib dan transparan bagi seluruh mahasiswa FMIPA.</p>',
    null,
    '2026-09-25'
  ),
  (
    'Pengumuman Contoh 06: Rilis Kalender Kerja Triwulan Keempat (Dummy)',
    'dummy-pengumuman-06',
    '<p>Jadwal rapat rutin komisi dan sidang pleno untuk periode Oktober hingga Desember 2026 telah ditetapkan dan mulai berlaku sejak awal pekan ini.</p>',
    null,
    '2026-09-04'
  ),
  (
    'Pengumuman Contoh 07: Rangkuman Forum Dialog Mahasiswa Baru FMIPA (Dummy)',
    'dummy-pengumuman-07',
    '<p>DPM FMIPA menyelenggarakan <strong>Forum Dialog Mahasiswa Baru</strong> untuk memperkenalkan peran legislatif mahasiswa, alur penyampaian aspirasi, serta ruang partisipasi dalam kegiatan pengawasan di tingkat fakultas.</p><p>Dalam sesi tanya jawab, peserta menyampaikan berbagai pertanyaan mengenai:</p><ul><li>Cara mengakses produk hukum dan peraturan organisasi mahasiswa.</li><li>Proses tindak lanjut aduan fasilitas ruang kelas dan akses internet kampus.</li><li>Kesempatan magang atau keterlibatan kepanitiaan bersama komisi DPM.</li></ul><p>Materi paparan contoh tersedia melalui <a href="https://example.com">arsip materi forum</a> untuk dibaca kembali oleh peserta.</p>',
    null,
    '2026-08-19'
  ),
  (
    'Pengumuman Contoh 08: Pembaruan Prosedur Peminjaman Ruang Sekretariat Bersama (Dummy)',
    'dummy-pengumuman-08',
    '<p>Hasil rapat koordinasi lintas lembaga mahasiswa menyepakati penyesuaian jadwal penggunaan ruang rapat bersama di gedung kegiatan mahasiswa FMIPA.</p><p>Setiap organisasi diminta mencatatkan jadwal pemakaian minimal dua hari sebelumnya agar tidak terjadi benturan agenda antarhimpunan maupun komisi.</p>',
    null,
    '2026-07-29'
  ),
  (
    'Pengumuman Contoh 09: Evaluasi Tengah Tahun Pengawasan Program Kerja (Dummy)',
    'dummy-pengumuman-09',
    '<p>Seluruh komisi telah menyelesaikan <strong>Evaluasi Tengah Tahun 2026</strong> terhadap realisasi program kerja organisasi eksekutif mahasiswa di lingkungan FMIPA. Proses penilaian dilakukan melalui pemeriksaan dokumen laporan serta sesi klarifikasi terbuka bersama penanggung jawab kegiatan.</p><p>Secara umum, sebagian besar kegiatan berjalan sesuai jadwal yang direncanakan pada awal periode. Namun, terdapat beberapa catatan perbaikan terkait ketepatan waktu publikasi informasi kegiatan dan kelengkapan dokumentasi administrasi.</p><p>Rekomendasi tertulis telah diserahkan kepada masing-masing bidang pelaksana untuk ditindaklanjuti pada paruh kedua kepengurusan. Evaluasi lanjutan akan dilakukan menjelang akhir semester guna memastikan setiap rekomendasi benar-benar diterapkan.</p><p>Informasi ini merupakan contoh teks panjang tanpa daftar poin untuk menguji jarak antarparagraf dan keterbacaan tulisan panjang di layar HP maupun desktop.</p>',
    null,
    '2026-07-08'
  ),
  (
    'Pengumuman Contoh 10: Undangan Masukan Publik Rancangan Ketetapan (Dummy)',
    'dummy-pengumuman-10',
    '<p>Mahasiswa FMIPA dapat mengirimkan usulan tertulis terkait penyempurnaan tata cara pemilihan wakil mahasiswa melalui <a href="https://example.com">halaman masukan contoh</a> hingga akhir bulan Juni.</p>',
    null,
    '2026-06-17'
  ),
  (
    'Pengumuman Contoh 11: Rapat Koordinasi Komisi IV dan Perwakilan Jurusan (Dummy)',
    'dummy-pengumuman-11',
    '<p>Komisi IV mengadakan pertemuan bersama delegasi dari tiap jurusan untuk menyelaraskan saluran komunikasi informasi akademik dan kegiatan kemahasiswaan.</p><ul><li>Pemetaan jadwal kegiatan besar di tiap jurusan selama semester genap.</li><li>Penyusunan daftar narahubung resmi untuk percepatan distribusi pengumuman.</li></ul><p>Hasil pertemuan ini menjadi dasar koordinasi bulanan antarperwakilan mahasiswa FMIPA.</p>',
    null,
    '2026-05-22'
  ),
  (
    'Pengumuman Contoh 12: Pengesahan Susunan Komisi DPM FMIPA Periode 2026 (Dummy)',
    'dummy-pengumuman-12',
    '<p>Melalui rapat pleno perdana periode 2026, <strong>susunan pimpinan dan empat komisi DPM FMIPA</strong> resmi ditetapkan untuk menjalankan fungsi legislasi, pengawasan, dan penyerapan aspirasi mahasiswa.</p><p>Daftar lengkap pimpinan dan anggota komisi dapat dilihat pada halaman Anggota Parlemen. Data pada pengumuman ini adalah data contoh untuk pengujian awal halaman pengumuman.</p>',
    null,
    '2026-04-10'
  );

commit;
