# Dokumen Perencanaan Website DPM FMIPA

Dokumen perencanaan dan spesifikasi · Dibuat 5 Desember 2026 · Status: Tahap 1 (Perencanaan) selesai

Dokumen ini merangkum semua keputusan yang sudah diambil untuk website DPM FMIPA, mulai dari teknologi, halaman, isi tiap halaman, fitur CMS, sampai rancangan database. Bagian yang bertanda **Keputusan** sudah disepakati. Bagian yang bertanda **Usulan** adalah saran teknis yang boleh diubah saat pengerjaan. Semua teks isi website memakai data dummy dulu, teks asli dicari belakangan, karena fokus saat ini adalah fitur.

## 1. Ringkasan Proyek

| Hal | Keterangan |
| --- | --- |
| Nama proyek | Website DPM FMIPA (Dewan Perwakilan Mahasiswa) |
| Jenis | Website profil organisasi dengan CMS buatan sendiri |
| Tujuan | Menjadi website resmi yang di-deploy sungguhan, berisi profil, struktur anggota, produk hukum, pengumuman, dan akses ke layanan aspirasi mahasiswa |
| Framework | Next.js |
| CMS | Dibuat sendiri (bukan Payload CMS) sebagai panel admin di dalam proyek Next.js yang sama |
| Database dan layanan | Supabase (PostgreSQL, Auth, Storage) |
| Pengelola konten | Satu akun admin |
| Isi konten | Dummy dulu, diganti data asli nanti |

## 2. Daftar Keputusan

| No | Topik | Keputusan |
| --- | --- | --- |
| 1 | Framework | Next.js |
| 2 | CMS | Dibuat sendiri, bukan memakai Payload CMS |
| 3 | Database dan layanan | Supabase untuk database, login admin, dan penyimpanan file |
| 4 | Admin | Hanya pemilik akun admin yang bisa mengubah konten |
| 5 | Jumlah halaman | 7 bagian: Beranda, Tentang, Anggota Parlemen, Produk Hukum, Pengumuman, MIPA Mendengar, Footer |
| 6 | Halaman Tentang dan Footer | Ditulis langsung di kode, tidak bisa diubah lewat admin |
| 7 | MIPA Mendengar | Hanya teks singkat dan tombol ke Google Form, tanpa tabel database dan tanpa form sendiri |
| 8 | Pengumuman | Berita atau informasi terbaru saja. Tanpa kategori, tanpa filter, tanpa dokumentasi |
| 9 | Agenda | Dihapus, karena kegiatan baru ditampilkan setelah selesai sehingga sifatnya sudah berita |
| 10 | Anggota Parlemen | Hanya periode sekarang, tanpa arsip periode sebelumnya |
| 11 | Produk Hukum | Dokumen PDF bisa dibaca langsung di website tanpa download, tombol unduh tetap ada |
| 12 | Beranda | Hero dengan deskripsi singkat DPM (menggantikan tagline), tujuh foto pimpinan, informasi terbaru, blok MIPA Mendengar, footer |
| 13 | Footer | Identitas (logo dan nama), tautan cepat, alamat, media sosial, kotak Google Maps |
| 14 | Isi teks | Dummy dulu, fokus ke fitur |

## 3. Teknologi dan Arsitektur

### 3.1 Susunan teknologi

| Lapisan | Pilihan | Status |
| --- | --- | --- |
| Framework web | Next.js (App Router) | Keputusan |
| Bahasa | TypeScript (JavaScript juga bisa) | Usulan |
| Gaya tampilan | Tailwind CSS | Usulan |
| Database | Supabase PostgreSQL | Keputusan |
| Login admin | Supabase Auth | Keputusan |
| Penyimpanan file | Supabase Storage (foto, gambar, PDF) | Keputusan |
| Logika simpan, ubah, hapus | Server Actions di Next.js | Usulan |
| Validasi input | Zod | Usulan |
| Hosting | Vercel | Usulan |
| Domain dan HTTPS | Domain sendiri, HTTPS otomatis dari Vercel | Usulan |
| Kode | GitHub | Usulan |

### 3.2 Alur kerja sistem

1. Pengunjung membuka halaman publik. Next.js mengambil data dari Supabase dan menampilkannya.
2. Admin masuk lewat halaman login. Supabase Auth memeriksa email dan password.
3. Admin membuka panel admin, lalu menambah, mengubah, atau menghapus data. File diunggah ke Supabase Storage.
4. Setelah data berubah, halaman publik yang terkait diperbarui otomatis.

### 3.3 Alasan membuat CMS sendiri

CMS sendiri lebih banyak dikerjakan dibanding memakai CMS siap pakai, tetapi cocok untuk belajar dan isinya terbatas hanya tiga modul. Yang perlu dibuat sendiri: halaman login, proteksi halaman admin, form tambah dan ubah, hapus dengan konfirmasi, upload file, dan validasi.

## 4. Peta Situs dan Rute

| Halaman | Rute (usulan) | Sumber data | Diubah lewat admin? |
| --- | --- | --- | --- |
| Beranda | / | Kode + tabel anggota + tabel pengumuman | Sebagian (otomatis dari data) |
| Tentang | /tentang | Ditulis di kode | Tidak |
| Anggota Parlemen | /anggota-parlemen | Tabel anggota | Ya |
| Produk Hukum | /produk-hukum | Tabel produk\_hukum + Storage | Ya |
| Pengumuman (daftar) | /pengumuman | Tabel pengumuman | Ya |
| Pengumuman (detail) | /pengumuman/\[slug\] | Tabel pengumuman | Ya |
| MIPA Mendengar | /mipa-mendengar | Ditulis di kode, tombol ke Google Form | Tidak |
| Footer | Tampil di semua halaman | Ditulis di kode | Tidak |
| Login admin | /admin/login | Supabase Auth | Tidak |
| Panel admin | /admin | Dilindungi login | Ya |
| Kelola pengumuman | /admin/pengumuman | Tabel pengumuman | Ya |
| Kelola anggota | /admin/anggota | Tabel anggota | Ya |
| Kelola produk hukum | /admin/produk-hukum | Tabel produk\_hukum | Ya |

Menu navigasi atas berisi: Beranda, Tentang, Anggota Parlemen, Produk Hukum, Pengumuman, MIPA Mendengar. Menu ini dipakai juga sebagai tautan cepat di footer.

## 5. Detail Tiap Halaman

### 5.1 Beranda

Urutan bagian dari atas ke bawah (**Keputusan**):

1. **Hero Section**
   - Nama DPM FMIPA.
   - Deskripsi singkat tentang DPM (dua sampai tiga kalimat). Deskripsi ini menggantikan tagline. Isi dummy dulu.
   - Gambar atau logo.
2. **Pimpinan Parlemen**
   - Menampilkan tujuh foto: Ketua, Sekretaris, Bendahara, Ketua Komisi I, Ketua Komisi II, Ketua Komisi III, Ketua Komisi IV.
   - Tiap kartu berisi foto, nama, dan jabatan.
   - Data diambil otomatis dari tabel anggota, jadi foto tidak diunggah dua kali.
   - Urutan tampil: Ketua, Sekretaris, Bendahara, lalu Ketua Komisi I sampai IV.
3. **Informasi Terbaru**
   - Menampilkan beberapa pengumuman terakhir dari tabel pengumuman (usulan: tiga item).
   - Tiap item berisi gambar, judul, tanggal, dan cuplikan isi.
   - Ada tombol Lihat semua yang mengarah ke halaman Pengumuman.
4. **MIPA Mendengar**
   - Keterangan kecil dan akses cepat (tombol) yang mengarah ke Google Form.
   - Ringkas, karena halaman MIPA Mendengar punya halaman sendiri.
5. **Footer** (lihat bagian 5.7).

Bagian Tentang singkat tidak ada di Beranda, karena sudah diwakili deskripsi di hero.

### 5.2 Tentang

Isi ditulis langsung di kode (**Keputusan**). Jika perlu diubah, edit kode lalu deploy ulang. Isi dummy dulu.

Susunan halaman:

1. **Header halaman**: judul Tentang DPM FMIPA, dengan gambar atau logo.
2. **Profil**: penjelasan singkat apa itu DPM FMIPA dan perannya.
3. **Sejarah**: bisa paragraf biasa, atau garis waktu jika ada tahun-tahun penting.
4. **Visi dan Misi**: visi sebagai satu kalimat besar, misi sebagai daftar bernomor.
5. **Tugas dan Fungsi**: daftar poin sesuai dokumen resmi DPM.

Saat teks asli dicari, sumber yang disarankan adalah dokumen resmi DPM seperti AD/ART atau peraturan DPM, supaya isinya akurat.

### 5.3 Anggota Parlemen

Hanya menampilkan anggota periode sekarang (**Keputusan**). Saat pergantian kepengurusan, admin mengganti datanya, tidak ada arsip periode lama.

Susunan halaman:

1. **Header halaman**: judul Anggota Parlemen.
2. **Pimpinan**: Ketua, Sekretaris, dan Bendahara dalam kartu yang lebih besar.
3. **Empat komisi**: Komisi I sampai IV. Tiap komisi punya bagian sendiri berisi ketua komisi lalu anggotanya. Ditampilkan dalam tab atau bagian yang bisa dibuka-tutup agar halaman tidak terlalu panjang.

Tiap kartu orang berisi: foto, nama, jabatan. Jika foto belum ada, tampilkan gambar pengganti (inisial atau ikon orang).

Catatan: nama atau bidang tiap komisi belum ditentukan. Sementara cukup ditulis Komisi I sampai Komisi IV.

### 5.4 Produk Hukum

Isi: kumpulan peraturan, undang-undang, ketetapan, dan keputusan yang diterbitkan DPM. Dokumen berupa PDF.

Susunan halaman:

1. **Header halaman**: judul Produk Hukum dan satu kalimat penjelasan.
2. **Pencarian dan filter**
   - Kolom cari berdasarkan judul dan nomor dokumen.
   - Filter jenis: peraturan, undang-undang, ketetapan, keputusan.
   - Filter tahun.
3. **Daftar dokumen**: tiap item menampilkan judul, nomor, jenis, tahun, dan dua tombol.
   - **Baca**: membuka PDF langsung di website tanpa download (**Keputusan**).
   - **Unduh**: mengunduh file PDF (**Keputusan**, tombol unduh tetap ada).

Catatan teknis (**Usulan**):

- Tampilan baca langsung bisa berupa jendela pop-up atau halaman khusus berisi PDF tertanam.
- Di HP, tampilan PDF tertanam kadang kurang mulus, sehingga tombol unduh sekaligus menjadi cadangan.
- Untuk unduhan, pakai opsi download dari Supabase Storage (getPublicUrl dengan opsi download), karena atribut download biasa tidak bekerja untuk file dari domain lain.
- Urutan daftar: tahun terbaru lebih dulu.

### 5.5 Pengumuman

Isi: berita dan informasi terbaru DPM. **Keputusan**: tanpa kategori, tanpa filter, tanpa agenda, tanpa dokumentasi.

Susunan halaman daftar:

1. **Header halaman**: judul Pengumuman.
2. **Daftar kartu**: diurutkan dari yang terbaru. Tiap kartu berisi gambar, judul, tanggal, dan cuplikan isi.
3. **Pembagian halaman** (pagination) jika jumlahnya banyak (usulan: sembilan item per halaman).

Halaman detail:

- Judul, tanggal, gambar utama, dan isi lengkap.
- Tombol kembali ke daftar pengumuman.

### 5.6 MIPA Mendengar

Halaman pelayanan mahasiswa untuk menyampaikan aspirasi, kritik, saran, dan pengaduan kepada DPM. **Keputusan**: tidak ada form sendiri dan tidak ada tabel database. Pengunjung dialihkan ke Google Form.

Isi halaman (**Keputusan**: cukup teks singkat dan tombol):

1. Judul MIPA Mendengar.
2. Teks singkat tentang apa itu MIPA Mendengar dan jenis yang bisa disampaikan (aspirasi, kritik, saran, pengaduan).
3. Satu tombol besar yang mengarah ke Google Form (buka di tab baru).

Tidak ada penjelasan alur. Karena memakai Google Form, tidak perlu perlindungan spam atau penyimpanan data di database sendiri. Tanggapan masuk dikelola lewat Google Form dan Google Sheets.

### 5.7 Footer

Muncul di semua halaman dan ditulis langsung di kode (**Keputusan**).

Isi footer:

1. **Identitas**: logo dan nama DPM FMIPA saja, tanpa kalimat singkat.
2. **Tautan cepat**: Beranda, Tentang, Anggota Parlemen, Produk Hukum, Pengumuman, MIPA Mendengar.
3. **Alamat**: alamat sekretariat DPM FMIPA.
4. **Media sosial**: ikon yang mengarah ke akun resmi DPM.
5. **Kotak Google Maps**: peta lokasi sekretariat, ditanam lewat fitur Sematkan peta di Google Maps (tanpa API key). Gunakan pemuatan tertunda (lazy loading) agar halaman tetap cepat.

Tata letak: di layar lebar berjajar beberapa kolom, di HP tersusun ke bawah.

## 6. Fitur CMS (Panel Admin)

### 6.1 Akses dan keamanan admin

- **Keputusan**: hanya satu akun admin, dan hanya pemilik akun itu yang bisa mengubah konten.
- Login memakai email dan password lewat Supabase Auth, di halaman /admin/login.
- Pendaftaran akun umum dimatikan di pengaturan Supabase. Akun admin dibuat manual lewat dashboard Supabase.
- Semua halaman di bawah /admin dilindungi: pengunjung yang belum login diarahkan ke halaman login.
- Ada tombol keluar (logout).
- Aturan akses database (Row Level Security) memastikan data hanya bisa diubah oleh admin yang sudah login, walaupun seseorang mencoba memanggil database langsung.

### 6.2 Modul yang dikelola admin

Ada tiga modul. Halaman Tentang, Footer, dan MIPA Mendengar tidak masuk CMS.

| Modul | Kemampuan |
| --- | --- |
| Pengumuman | Daftar, tambah, ubah, hapus, upload gambar |
| Anggota | Daftar, tambah, ubah, hapus, upload foto, atur jabatan, komisi, dan urutan tampil |
| Produk Hukum | Daftar, tambah, ubah, hapus, upload PDF, atur jenis dan tahun |

Cara kerja umum tiap modul (**Usulan**):

- Halaman daftar berupa tabel dengan kolom cari dan tombol Tambah.
- Form tambah dan ubah memakai validasi: kolom wajib tidak boleh kosong, tipe dan ukuran file diperiksa.
- Hapus selalu meminta konfirmasi. Saat data dihapus, file di Storage ikut dihapus.
- Setelah simpan, tampil pesan berhasil atau pesan galat yang jelas.
- Setelah data berubah, halaman publik terkait diperbarui otomatis.
- Urutan pengerjaan: selesaikan modul Pengumuman dulu sebagai pola, lalu tiru untuk Anggota dan Produk Hukum.

### 6.3 Batas unggahan (Usulan)

| Jenis file | Format | Ukuran maksimal |
| --- | --- | --- |
| Foto anggota | JPG, PNG, WebP | 2 MB |
| Gambar pengumuman | JPG, PNG, WebP | 2 MB |
| Dokumen produk hukum | PDF | 10 MB |

## 7. Rancangan Database (Usulan)

Hanya tiga tabel. Halaman MIPA Mendengar tidak memakai tabel.

### 7.1 Tabel pengumuman

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid | Kunci utama |
| judul | text | Wajib |
| slug | text | Unik, untuk alamat halaman detail |
| isi | text | Isi lengkap pengumuman |
| gambar\_url | text | Alamat gambar di Storage, boleh kosong |
| tanggal | date | Tanggal tampil, default hari ini |
| dibuat\_pada | timestamptz | Otomatis |
| diperbarui\_pada | timestamptz | Otomatis |

Tidak ada kolom kategori (keputusan: kategori dihapus).

### 7.2 Tabel anggota

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid | Kunci utama |
| nama | text | Wajib |
| jabatan | text | Salah satu: ketua, sekretaris, bendahara, ketua\_komisi, anggota\_komisi |
| komisi | smallint | 1 sampai 4. Wajib untuk ketua\_komisi dan anggota\_komisi, kosong untuk pimpinan |
| foto\_url | text | Alamat foto di Storage, boleh kosong |
| urutan | integer | Urutan tampil dalam kelompoknya |
| dibuat\_pada | timestamptz | Otomatis |

Aturan tampil:

- Beranda: ambil jabatan ketua, sekretaris, bendahara, dan ketua\_komisi (total tujuh orang).
- Halaman Anggota Parlemen: pimpinan di atas, lalu tiap komisi berisi ketua komisi dan anggota komisi.

### 7.3 Tabel produk\_hukum

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid | Kunci utama |
| judul | text | Wajib |
| nomor | text | Nomor dokumen |
| jenis | text | Salah satu: peraturan, undang\_undang, ketetapan, keputusan |
| tahun | integer | Tahun penerbitan |
| file\_url | text | Alamat PDF di Storage |
| dibuat\_pada | timestamptz | Otomatis |

### 7.4 Penyimpanan file (Storage)

| Bucket | Isi | Akses baca | Akses unggah |
| --- | --- | --- | --- |
| foto-anggota | Foto anggota | Publik | Admin |
| gambar-pengumuman | Gambar pengumuman | Publik | Admin |
| dokumen-hukum | PDF produk hukum | Publik | Admin |

### 7.5 Aturan akses (Row Level Security)

- Semua tabel: siapa pun boleh membaca (select).
- Tambah, ubah, hapus: hanya pengguna yang sudah login sebagai admin.
- Kunci rahasia (service role key) tidak boleh dipakai di sisi pengunjung dan tidak boleh masuk ke kode yang dikirim ke browser.

## 8. Ketentuan Umum Tampilan dan Teknis

### 8.1 Tampilan

- Responsif: nyaman di HP, tablet, dan laptop. Dirancang mulai dari tampilan HP.
- Navigasi atas yang berubah menjadi menu tombol di HP.
- Konsisten: satu gaya warna, huruf, dan jarak di semua halaman. Warna mengikuti identitas DPM FMIPA (warna belum ditentukan).
- Gambar tampil dengan ukuran seragam dan tidak memperlambat halaman.
- Tersedia tampilan kosong yang rapi jika data belum ada (misalnya belum ada pengumuman).

### 8.2 SEO dan berbagi tautan

- Judul dan deskripsi unik di tiap halaman.
- Pengumuman memakai gambar dan judul untuk pratinjau saat dibagikan (Open Graph).
- Ada favicon, sitemap, dan robots.

### 8.3 Performa

- Gunakan komponen gambar bawaan Next.js.
- Halaman publik diambil dari data dan disimpan sementara (cache), lalu diperbarui saat admin mengubah data.
- Peta Google Maps dimuat tertunda.

### 8.4 Aksesibilitas

- Setiap gambar punya teks alternatif.
- Kontras warna cukup, ukuran huruf nyaman dibaca.
- Tombol dan tautan bisa dipakai dengan keyboard.

### 8.5 Keamanan

- HTTPS aktif di domain.
- Variabel rahasia disimpan sebagai environment variable di Vercel, tidak di dalam kode.
- Input dari form admin divalidasi di sisi server.
- Pendaftaran umum dimatikan, aturan akses database aktif.

## 9. Yang Sengaja Tidak Dibuat

| Fitur | Alasan |
| --- | --- |
| Kategori dan filter pengumuman | Diputuskan tidak perlu |
| Agenda kegiatan | Kegiatan baru ditampilkan setelah selesai, jadi sudah termasuk berita |
| Dokumentasi kegiatan | Diputuskan tidak perlu |
| Arsip anggota periode sebelumnya | Hanya periode sekarang |
| Form aspirasi sendiri dan tabel aspirasi | Memakai Google Form |
| Mengubah Tentang dan Footer lewat admin | Ditulis di kode |
| Pendaftaran pengguna umum | Hanya satu akun admin |
| Beberapa peran admin | Hanya satu akun admin |

## 10. Yang Masih Perlu Disiapkan atau Diputuskan

### 10.1 Bahan yang perlu dikumpulkan

- [ ] Logo DPM FMIPA (file gambar, sebaiknya PNG transparan atau SVG).
- [ ] Gambar untuk hero.
- [ ] Teks asli: profil, sejarah, visi, misi, tugas dan fungsi.
- [ ] Deskripsi singkat DPM untuk hero.
- [ ] Data dan foto tujuh pimpinan, serta data anggota empat komisi.
- [ ] Nama atau bidang tiap komisi, jika ada.
- [ ] Dokumen produk hukum dalam bentuk PDF, beserta judul, nomor, jenis, dan tahun.
- [ ] Alamat sekretariat dan titik lokasi untuk Google Maps.
- [ ] Akun media sosial yang mau ditampilkan.
- [ ] Tautan Google Form MIPA Mendengar.
- [ ] Nama domain yang diinginkan.
- [ ] Warna identitas DPM FMIPA.
- [ ] Email yang dipakai untuk akun admin dan siapa pemegangnya.

### 10.2 Hal yang belum diputuskan

- Cara menulis isi pengumuman: kolom teks biasa atau editor teks yang bisa menebalkan dan membuat daftar.
- Apakah pengumuman perlu status draf (disimpan dulu, belum tampil) atau langsung tampil saat disimpan.
- Jumlah item Informasi Terbaru di Beranda (usulan tiga).
- Jumlah pengumuman per halaman (usulan sembilan).
- Apakah footer memakai baris hak cipta di bagian paling bawah.
- Tautan Google Form ditulis di kode atau disimpan di pengaturan yang bisa diubah.

## 11. Roadmap Pengerjaan

| Tahap | Yang dikerjakan | Hasil akhir | Status |
| --- | --- | --- | --- |
| 1. Perencanaan | Menentukan halaman, isi, fitur, dan admin | Dokumen ini | Selesai |
| 2. Siapkan alat | Install Node.js, Git, VS Code. Buat proyek Next.js dan repo GitHub | Proyek kosong yang bisa dijalankan | Belum |
| 3. Desain database | Buat proyek Supabase, tabel pengumuman, anggota, produk\_hukum, bucket Storage, dan aturan akses | Database siap dipakai | Belum |
| 4. Halaman publik | Beranda, Tentang, Anggota Parlemen, Produk Hukum, Pengumuman, MIPA Mendengar, dan Footer, rapi di HP | Tampilan website jadi dengan data dummy | Belum |
| 5. Login admin | Supabase Auth dan proteksi halaman admin | Hanya admin yang bisa masuk | Belum |
| 6. Halaman admin | Modul Pengumuman dulu, lalu Anggota dan Produk Hukum, termasuk upload file | CMS berfungsi | Belum |
| 7. Pengujian dan perapian | Cek tampilan HP, kecepatan, SEO, keamanan, dan aturan akses database | Website siap rilis | Belum |
| 8. Deploy | Kode ke GitHub, hubungkan ke Vercel, pasang domain, HTTPS aktif | Website online | Belum |

Urutan belajar yang menyertai roadmap: tahap 1 dan 2 untuk persiapan, tahap 3 dan 4 untuk dasar front-end dan database, tahap 5 dan 6 untuk back-end, tahap 8 untuk deployment.

## 12. Daftar Periksa Sebelum Rilis

- [ ] Semua halaman terbuka dan tidak ada tautan rusak.
- [ ] Tampilan rapi di HP, tablet, dan laptop.
- [ ] Tujuh foto pimpinan tampil benar di Beranda.
- [ ] Anggota Parlemen menampilkan pimpinan dan empat komisi dengan benar.
- [ ] PDF produk hukum bisa dibaca langsung dan bisa diunduh.
- [ ] Pencarian dan filter produk hukum bekerja.
- [ ] Tombol MIPA Mendengar membuka Google Form yang benar.
- [ ] Peta Google Maps menunjuk lokasi sekretariat yang benar.
- [ ] Halaman admin tidak bisa dibuka tanpa login.
- [ ] Pendaftaran umum di Supabase sudah dimatikan.
- [ ] Aturan akses database sudah aktif di semua tabel dan bucket.
- [ ] Semua teks dummy sudah diganti data asli.
- [ ] Judul dan deskripsi halaman terisi, favicon terpasang.
- [ ] Domain aktif dan HTTPS menyala.
