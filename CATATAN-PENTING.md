# Catatan Penting Proyek Website DPM FMIPA

Pengingat untuk pemilik proyek, dibaca sebelum deploy.

> **PERINGATAN:** File ini **TIDAK BOLEH** berisi kunci, password, atau token apa pun. Hanya tulis nama variabelnya saja.

---

## 1. Keamanan (jangan dilanggar)

- Kunci `service_role` atau secret Supabase tidak boleh masuk ke kode atau dibagikan ke siapa pun.
- Password database Supabase disimpan secara pribadi, tidak pernah ditulis di repo atau di chat.
- File `.env.local` tidak ikut ke GitHub (diabaikan lewat `.gitignore` baris `.env*`). Yang ikut ke repo hanya `.env.example`.
- Hak akses tabel: `anon` hanya punya `SELECT`, sedangkan `authenticated` punya `SELECT`, `INSERT`, `UPDATE`, dan `DELETE`. Aturan ini dicatat di `supabase/migrations/0002_hak_akses_tabel.sql`.
- Aturan tulis database dan Storage hanya untuk akun yang terdaftar di `public.admin_pengguna` (fungsi `public.adalah_admin()`), bukan semua pengguna yang login (migrasi `0003`). Setiap akun admin baru WAJIB ditambahkan ke tabel itu lewat SQL Editor. Pendaftaran umum dan login anonim harus tetap mati.
- Pendaftaran pengguna umum di Supabase Auth sudah dimatikan. Saklar **"Enable email provider"** harus tetap hidup supaya login admin bisa berjalan.
- Semua halaman dan Server Action admin WAJIB memanggil `pastikanAdmin()` (`src/lib/auth.ts`), yang memakai `getUser()`, bukan `getSession()`. Proxy (`src/proxy.ts`) hanya lapisan pertama.
- Jangan pernah menyalakan kembali pendaftaran umum.

## 2. Variabel Lingkungan

Semua variabel di bawah harus diisi lagi di Vercel saat deploy, karena `.env.local` tidak ikut ke GitHub:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_GOOGLE_FORM_URL` (kalau kosong, tombol MIPA Mendengar menampilkan `"Formulir akan segera tersedia."`)

Catatan: setelah mengubah `.env.local`, server `npm run dev` harus dihentikan lalu dijalankan ulang.

## 3. Data Dummy (harus bersih sebelum diluncurkan)

- Data contoh ada di `supabase/seed/data_dummy.sql` (23 anggota dengan nama berakhiran `"(Dummy)"` dan 12 pengumuman dengan slug berawalan `"dummy-"`).
- Data contoh produk hukum ada di `supabase/seed/data_dummy_produk_hukum.sql` (10 baris berjudul berakhiran `"(Dummy)"`, dihapus lewat `supabase/seed/hapus_dummy.sql`).
- Hapus data contoh tersebut menggunakan `supabase/seed/hapus_dummy.sql` di Supabase SQL Editor.
- Data pengumuman dan anggota di-cache. Cara paling aman menghapus data dummy: tombol Hapus di admin (cache ikut disegarkan). Kalau memakai hapus_dummy.sql, halaman publik baru berubah setelah cache berakhir (maksimal sekitar 1 jam) atau setelah ada satu data disimpan, diubah, atau dihapus lewat admin.
- Data produk hukum dummy memakai 4 PDF contoh yang sama untuk banyak baris. Cara paling aman menghapusnya: tombol Hapus di admin (berkas hanya dihapus saat baris terakhir yang memakainya dihapus, dan cache ikut disegarkan).

- [ ] Data asli sudah dimasukkan lewat panel admin
- [ ] Data dummy sudah dihapus
- [ ] Cek Beranda dan semua halaman agar tidak ada tulisan `"(Dummy)"` yang tersisa
- [ ] Hapus 4 PDF contoh dari bucket dokumen-hukum lewat dasbor Supabase (Storage), karena hapus_dummy.sql tidak menghapus berkas

## 4. Teks dan Aset Sementara yang Harus Diganti

- [x] Logo asli DPM FMIPA (terpasang lewat src/components/logo-dpm.tsx di header, hero, judul halaman, footer, login admin, panel admin, dan src/app/icon.png)
- [ ] Deskripsi singkat DPM di Hero (teks sementara)
- [ ] Alamat sekretariat, akun media sosial, dan tautan peta di `src/lib/situs.ts` (`petaEmbedUrl` kosong, peta baru tampil setelah diisi)
- [ ] Tautan Google Form asli
- [ ] Isi halaman Tentang (profil, sejarah, visi misi, tugas dan fungsi)
- [ ] Nama tiap komisi (sekarang hanya `"Komisi I"` sampai `"Komisi IV"`)
- [ ] Baris hak cipta di footer (sekarang `"© 2026 DPM FMIPA"`)
- [ ] Nama domain dan warna identitas final
- [ ] Isi halaman Tentang ada di `src/content/tentang.ts` (semua teks sementara)
- [ ] Nama tiap komisi ada di `src/content/komisi.ts` (sementara Komisi I sampai IV)
- [ ] Ganti poin Tugas dan Fungsi di `src/content/tentang.ts` dengan isi AD/ART DPM FMIPA yang resmi
- [ ] Teks halaman MIPA Mendengar ada di `src/content/mipa-mendengar.ts` (sementara)

## 5. Bahan yang Perlu Dikumpulkan

- [ ] Logo
- [ ] Gambar hero (opsional)
- [ ] Teks asli
- [ ] Data dan foto anggota
- [ ] Nama tiap komisi
- [ ] PDF produk hukum
- [ ] Alamat dan titik peta
- [ ] Akun media sosial
- [ ] Tautan Google Form
- [ ] Nama domain
- [ ] Warna identitas
- [ ] Email admin

## 6. Database dan Supabase

- Urutan migrasi: jalankan `0001_skema_awal.sql` (hanya aman sekali pada database kosong), lalu `0002_hak_akses_tabel.sql`, lalu `0003_batasi_tulis_ke_admin.sql` (aman dijalankan ulang). Setelah `0003`, jalankan perintah insert ke `public.admin_pengguna` (lihat komentar akhir file). Saat serah terima ke client, ubah email pada pengguna admin yang sama di Authentication (jangan membuat pengguna baru); kalau tetap membuat pengguna baru, tambahkan ke `public.admin_pengguna`.
- Temuan `SEC-03` (indeks unik parsial jabatan tunggal di tabel `anggota` dan batasan `CHECK` panjang teks pada ketiga tabel) masih tertunda dan direncanakan sebagai migrasi `0004`.
- Region proyek Supabase: Sydney (`ap-southeast-2`), tidak bisa diubah. Saat deploy, atur lokasi server Vercel yang dekat dengan database.
- Paket Free Supabase bisa otomatis "tidur" kalau lama tidak dipakai. Cek kebijakan terbaru sebelum peluncuran.
- Akun admin dibuat manual di dasbor Supabase (menu **Authentication**, **Users**). Pertimbangkan panjang minimum password 8 karakter.
- Query pengecekan hak akses sudah pernah dijalankan dan hasilnya sesuai (`anon` hanya `SELECT`).
- Keputusan: tetap memakai Supabase (database, login, penyimpanan). Hosting situs di Vercel tidak mengharuskan pindah database. Aiven sempat dipertimbangkan lalu dibatalkan.
- [ ] Akun admin sudah dibuat di dasbor Supabase (Authentication, Users) dengan Auto Confirm; email dan password disimpan pribadi, tidak pernah ditulis di repo atau chat

## 7. Yang Belum Dikerjakan (urutan roadmap)

- [x] Halaman publik: Tentang, Anggota Parlemen, Produk Hukum, Pengumuman (daftar dan halaman detail `/pengumuman/[slug]`), dan MIPA Mendengar (semua sudah selesai).
- [ ] Cache: pengambilan data belum memakai `"use cache"`. Dipasang saat panel admin dibuat, bersama revalidasi supaya halaman publik ikut berubah setelah data diubah.
- [ ] Editor teks untuk isi pengumuman: isi disimpan sebagai HTML dan **wajib** dibersihkan (sanitasi) di server sebelum disimpan. Pilih paket editor yang cocok dengan Next.js 16 saat mengerjakan panel admin.
- [x] Login admin dan proteksi rute `/admin` (catatan: alur login sukses, tampilan `/admin`, dan tombol Keluar perlu diuji manual oleh pemilik).
- [ ] Panel admin 3 modul (Pengumuman dulu), serta upload file dengan batas: gambar JPG, PNG, WebP maksimal 2 MB; PDF maksimal 10 MB.
- [ ] Unduhan PDF Produk Hukum memakai opsi download dari Supabase Storage (atribut `download` biasa tidak bekerja lintas domain). Di HP tampilan PDF tertanam kadang kurang mulus, sehingga tombol unduh menjadi cadangan.
- [ ] Poles tampilan: terapkan referensi desain tambahan (animasi, tata letak) area demi area, satu commit per area. Kumpulkan bahan di folder `referensi/`
- [ ] Daftar Produk Hukum dibatasi 100 dokumen tanpa pembagian halaman. Tambahkan pembagian halaman kalau dokumen asli melebihi itu.
- Panel admin: [x] kerangka dan daftar pengumuman; [x] tambah dan ubah pengumuman (editor Tiptap dan unggah gambar); [x] hapus pengumuman dan penyegaran halaman publik (modul Pengumuman di admin selesai); [x] modul Anggota di admin; [x] modul Produk Hukum di admin; [x] panel admin 3 modul selesai.
- [x] Audit Tahap 7 selesai (laporan di LAPORAN-AUDIT-TAHAP7.md); perbaikan di langkah berikutnya
- [x] Perbaikan teknis Tahap 7 (header keamanan, robots, sitemap, metadataBase)

## 8. Daftar Periksa Pengujian (tahap 7)

- [ ] Uji dengan data asli: nama panjang, judul panjang, foto dengan rasio aneh
- [ ] Uji di HP sungguhan, bukan hanya jendela browser yang dikecilkan
- [ ] Kecepatan dan animasi tetap ringan di HP
- [ ] SEO: judul dan deskripsi unik tiap halaman, favicon, sitemap, robots, Open Graph untuk pengumuman
- [ ] Keamanan dan aturan akses: coba ubah data tanpa login, harus ditolak
- [ ] Lencana `"Issue"` dari Next.js di mode dev tidak muncul
- [x] Rapikan cuplikan pengumuman di `src/lib/teks.ts`: hilangkan titik ganda sebelum `"..."` (contoh `"FMIPA...."`)
- [ ] Cari semua komentar `TODO` di kode, pastikan tidak ada yang terlewat
- [ ] Uji tampilan PDF tertanam (tombol Baca) di Chrome, Firefox, Safari, dan di HP sungguhan; tombol Unduh harus mengunduh berkas, bukan membukanya
- [ ] Uji pengumuman dengan gambar asli (rasio dan ukuran berbeda) setelah panel admin bisa mengunggah gambar
- [ ] Uji pratinjau tautan (Open Graph) di WhatsApp atau alat pratinjau setelah situs tayang
- [ ] Halaman detail pengumuman yang tidak ditemukan menampilkan 404 yang rapi tetapi berstatus HTTP 200 (perilaku Next.js 16 dengan cacheComponents; sudah noindex). Pertimbangkan pengecekan slug di proxy.ts bila status 404 murni dibutuhkan
- [ ] Isi metadataBase dengan alamat domain asli setelah domain ditentukan, supaya canonical, Open Graph, dan sitemap berisi alamat penuh
- [ ] Uji keamanan admin: tanpa login semua rute `/admin` harus mengarah ke login, dan data tidak bisa diubah lewat API publik dengan kunci anon
- [ ] Robots: larang `/admin` di `robots.txt` dan jangan masukkan rute admin ke sitemap
- [ ] Uji login admin di HP sungguhan
- [ ] Uji daftar admin di HP sungguhan
- [ ] Uji sungguhan di admin: tambah pengumuman dengan gambar JPG, PNG, WebP; coba berkas lebih dari 2 MB dan berkas yang bukan gambar (harus ditolak); ganti dan hapus gambar di form ubah dan pastikan berkas lama hilang dari bucket gambar-pengumuman
- [ ] Uji editor Tiptap di HP sungguhan (toolbar, ketik, tautan)
- [ ] Bersihkan berkas gambar yatim di bucket gambar-pengumuman bila ada (gagal-simpan atau penghapusan berkas yang tidak sempat)
- [ ] Uji hapus sungguhan: hapus pengumuman berisi gambar, pastikan baris hilang dan berkas hilang dari bucket gambar-pengumuman
- [ ] Uji penyegaran cache dalam mode produksi (`npm run build` lalu `npm run start`): ubah judul pengumuman di admin dan pastikan Beranda, daftar, dan detail langsung menampilkan perubahan
- [ ] Setelah deploy di Vercel, ulangi uji penyegaran cache di situs sungguhan (efektivitas cache di Vercel belum terbukti)
- [ ] Uji sungguhan modul Anggota: tambah ketua komisi, anggota dengan foto JPG PNG WebP, coba berkas lebih dari 2 MB dan berkas bukan gambar (harus ditolak), coba menambah Ketua kedua (harus ditolak), ubah jabatan dan komisi, geser naik dan turun, hapus anggota berfoto dan pastikan berkas hilang dari bucket foto-anggota
- [ ] Uji tombol Naik dan Turun dengan keyboard dan di HP sungguhan
- [ ] Opsional: tambah migrasi 0003 berisi indeks unik parsial agar database ikut menjaga satu Ketua, Sekretaris, Bendahara, dan satu ketua per komisi (sekarang hanya dijaga aplikasi)
- [ ] Uji sungguhan Produk Hukum: tambah dengan PDF kecil, dengan PDF 5 sampai 10 MB (harus berhasil setelah deploy di Vercel juga), berkas lebih dari 10 MB (harus ditolak), berkas teks yang diberi nama .pdf (harus ditolak dan objeknya terhapus dari bucket), ubah dengan mengganti berkas lalu cek berkas lama hilang (kecuali masih dipakai baris lain), hapus baris dan cek berkas
- [ ] Bersihkan berkas yatim di bucket dokumen-hukum secara berkala (berkas terunggah tetapi tidak jadi disimpan)
- [ ] Uji unggah PDF besar di HP sungguhan dengan jaringan seluler
- [ ] Isi NEXT_PUBLIC_SITE_URL di .env.local dan di Vercel dengan domain produksi (tanpa garis miring di akhir)
- [ ] Setelah deploy, cek header dengan curl -I serta /robots.txt dan /sitemap.xml di domain produksi
- [ ] Pastikan pendaftaran pengguna Supabase dimatikan (SEC-02)
- [ ] Pertimbangkan CSP penuh dan pembatasan aturan tulis RLS ke identitas admin sebagai langkah terpisah
- [ ] Jalankan `supabase/tests/uji_rls_admin.sql` di SQL Editor dan pastikan hasilnya sesuai harapan
- [ ] Pastikan login anonim dan semua provider selain Email mati di Authentication
- [ ] Setelah migrasi 0003, uji unggah di `/admin/anggota/komisi/[nomor]`, pengumuman, dan produk hukum

## 9. Deploy (tahap 8)

- [ ] Isi semua variabel lingkungan di Vercel (lihat bagian 2)
- [ ] Hubungkan repo GitHub (repo private tetap bisa dibaca Vercel)
- [ ] Atur domain dan pastikan HTTPS aktif
- [ ] Uji ulang setelah deploy: Beranda, semua halaman, dan login admin

## 10. Keputusan Final yang Sudah Diambil

- Desain: Clearday penuh, agent bebas berkreasi dengan isi `DESIGN.md`. Hero tanpa foto (gradasi biru dan cincin). Footer tanpa kata besar dan tanpa tautan `"Kembali ke atas"`.
- Pengumuman langsung tampil (tanpa status draf), isi memakai editor teks. Beranda menampilkan 4 pengumuman terbaru, halaman daftar menampilkan 9 per halaman.
- Tautan Google Form lewat variabel lingkungan.
- Satu akun admin, tanpa pendaftaran umum.
- Halaman Anggota Parlemen: komisi dalam akordeon, ada filter chip per komisi (perubahan dari rencana awal yang hanya memberi filter di Produk Hukum).
- Produk Hukum: cari dan filter lewat alamat halaman (q, jenis, tahun), PDF dibaca di jendela dialog bawaan, unduhan memakai parameter download dari Supabase Storage.
- Pengumuman: pembagian halaman lewat parameter alamat (9 per halaman). Isi pengumuman disimpan sebagai HTML dan dibersihkan lagi saat ditampilkan lewat `src/lib/html-aman.ts`. Tag yang diizinkan hanya `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `ul`, `ol`, `li`, `a`, `h2`, `h3`, `h4`, `blockquote`, jadi editor teks di admin nanti harus dibatasi ke tag yang sama.
- MIPA Mendengar: halaman statis dengan satu tombol ke Google Form (tab baru), tanpa form sendiri dan tanpa penjelasan alur.
- Admin: login email dan password lewat Server Action dengan Zod, rute `/admin` dilindungi proxy dan pemeriksaan ulang di server, tampilan admin terpisah dari situs publik lewat grup rute.
- Pengumuman di admin: slug dibuat otomatis dan tidak berubah saat diedit; tanggal bawaan hari ini menurut Asia/Jakarta; gambar JPG, PNG, WebP maksimal 2 MB diperiksa lewat isi berkas; isi dari editor Tiptap dibersihkan lewat `bersihkanHtml` sebelum disimpan.
- Pengumuman: hapus lewat dialog konfirmasi; baris database dihapus dulu baru berkas gambar; cache data publik diberi tag `'pengumuman'` dan disegarkan otomatis setiap tambah, ubah, atau hapus. Data anggota dan produk hukum BELUM di-cache dan baru dicache setelah modul adminnya dibuat.
- Anggota di admin: urutan hanya berlaku untuk anggota komisi dan diatur lewat tombol Naik dan Turun (tukar dengan tetangga lalu urutan dirapikan 1..n, tidak atomik); satu Ketua, Sekretaris, Bendahara, dan satu ketua per komisi dijaga aplikasi; foto JPG PNG WebP maksimal 2 MB dicek dari isi berkas; cache data anggota bertag 'anggota' dan disegarkan otomatis.
- Produk Hukum di admin: PDF maksimal 10 MB diunggah langsung dari browser ke Supabase Storage lewat alamat unggah bertanda tangan, tidak lewat Server Action (menghindari batas isi permintaan Vercel); server memeriksa ukuran dan tanda %PDF- sebelum menyimpan; alamat berkas dibangun server dari path acak; berkas hanya dihapus bila tidak dipakai baris lain; cache data produk hukum bertag 'produk-hukum' dan hanya untuk daftar tanpa kata kunci.
- Header keamanan dipasang di next.config.ts. CSP penuh ditunda karena berisiko merusak peta, gambar Supabase, dan PDF tertanam, dan nonce bertentangan dengan PPR. Alamat situs diambil dari NEXT_PUBLIC_SITE_URL.

## 11. Catatan Teknis

- Next.js 16.5.0, React 19, Tailwind CSS v4, Node v26, `cacheComponents` aktif.
- Di Tailwind v4, jangan membuat token spacing bernama `xs`, `sm`, `md`, `lg`, `xl` di `@theme` karena menimpa `max-w-xs` dan kawan-kawannya. Token proyek memakai prefix `space-`.
- Peringatan Git `"LF will be replaced by CRLF"` di Windows aman diabaikan.
- Di terminal gunakan `git --no-pager show --stat HEAD` supaya hasil tidak terpotong.
- Skill `antislop-pixel` ikut terpasang tapi tidak dipakai.
- Halaman publik berada di grup rute `src/app/(publik)`; admin di `src/app/admin`. Next.js 16 memakai `proxy.ts` sebagai pengganti middleware.
- Tiptap memakai hanya paket gratis MIT dari `@tiptap/`. JANGAN memasang paket `@tiptap-pro` atau membuat akun Tiptap. Editor dimuat hanya di halaman admin (`immediatelyRender: false`). Batas ukuran Server Action dinaikkan untuk unggahan gambar (lihat `next.config.ts`).
- Penyegaran cache memakai `updateTag("pengumuman")` dari `next/cache` di Server Action (Next.js 16), berpasangan dengan `"use cache"`, `cacheLife("hours")`, dan `cacheTag("pengumuman")` pada fungsi data publik. Jangan men-cache fungsi yang memakai cookie (klien server).
- Fungsi urutan (src/lib/urutan.ts) murni dan sudah diuji; tie-break urutan, lalu dibuat_pada, lalu id.
- src/lib/supabase/browser.ts hanya memakai kunci publik dan hanya dipakai untuk unggah PDF. Tidak ada kunci rahasia di browser.

---

## Aturan Pemeliharaan

Setiap kali suatu tugas selesai dikerjakan, ubah kotak centangnya dari `- [ ]` menjadi `- [x]`. Jika ada hal penting baru selama pengerjaan, tambahkan langsung ke bagian yang sesuai di file ini.
