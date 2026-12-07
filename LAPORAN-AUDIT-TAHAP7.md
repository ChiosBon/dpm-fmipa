# Laporan Audit Menyeluruh Tahap 7 (Website DPM FMIPA)

Tanggal audit: 7 Desember 2026
Sifat audit: Pemeriksaan saja (tidak mengubah kode aplikasi, konfigurasi, migrasi, paket, maupun `.env.local`).
Acuan: `AGENTS.md`, `DESIGN.md`, `PERENCANAAN.md`, `CATATAN-PENTING.md`, serta dokumentasi Next.js 16.5.0 di `node_modules/next/dist/docs/`.

---

## (a) Ringkasan Eksekutif

### 1. Hasil Garis Dasar (Baseline)

| Pemeriksaan | Perintah | Hasil | Ringkasan |
| --- | --- | --- | --- |
| Linter | `npm run lint` | LULUS (exit code 0) | 0 galat, 0 peringatan. |
| Build produksi | `npm run build` | LULUS (exit code 0) | Next.js 16.5.0 (Turbopack), kompilasi 1295 ms, TypeScript 3,1 detik, 21 rute terbentuk + `src/proxy.ts`. |
| Audit dependensi | `npm audit` | LULUS (exit code 0) | 0 kerentanan pada semua tingkat (critical: 0, high: 0, moderate: 0, low: 0). |

### 2. Jumlah Temuan per Tingkat

| Tingkat | Jumlah | Daftar ID |
| --- | --- | --- |
| Kritis | 0 | (tidak ada) |
| Tinggi | 5 | `SEC-01`, `SEC-02`, `SEO-01`, `SEO-02`, `CNT-01` |
| Sedang | 10 | `SEC-03`, `SEC-04`, `SEC-05`, `SEO-03`, `SEO-04`, `SEO-05`, `A11Y-01`, `A11Y-02`, `UX-01`, `UX-02` |
| Rendah | 6 | `SEO-06`, `A11Y-03`, `A11Y-04`, `SEC-06`, `HYG-01`, `PERF-01` |
| **Total** | **21** | |

### 3. Hal yang Sudah Baik

- **Kebersihan rahasia dan Git:** Tidak ditemukan `service_role`, `SERVICE_ROLE`, atau variabel rahasia lain di seluruh `src/`, `next.config.ts`, `package.json`, maupun 36 berkas `.next/static`. Hanya 3 variabel `NEXT_PUBLIC_*` yang dipakai (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_GOOGLE_FORM_URL`). `.env.local` diabaikan oleh `.gitignore:34`, tidak terlacak di `git ls-files`, dan tidak pernah masuk riwayat Git (`git log --all -- .env.local` kosong).
- **Proteksi rute admin berlapis:** Dilindungi dua lapis lewat `src/proxy.ts` (menggunakan `supabase.auth.getUser()`) dan `pastikanAdmin()` di server pada layout panel admin (`src/app/admin/(panel)/layout.tsx:45`), 10 dari 10 halaman admin, serta 11 dari 11 Server Action tulis/unggah. Seluruh uji `curl` tanpa login ke 8 rute admin di mode produksi mengembalikan `HTTP 307` ke `/admin/login`.
- **Sanitasi HTML dan pesan galat aman:** Satu-satunya `dangerouslySetInnerHTML` (`src/app/(publik)/pengumuman/[slug]/page.tsx:241`) selalu melewati daftar putih `bersihkanHtml()` (`src/lib/html-aman.ts` berbasis paket `xss`) baik saat disimpan maupun saat ditampilkan, memblokir tag berbahaya dan menambahkan `rel="noopener noreferrer"` pada tautan luar. Seluruh tautan eksternal `target="_blank"` di situs sudah memakai `rel="noopener noreferrer"`. Pesan galat ke pengguna generik dalam bahasa Indonesia tanpa bocoran detail teknis atau pesan galat database mentah.
- **Responsif dan area sentuh:** Pengujian browser pada lebar 320, 375, 768, 1280, dan 1920 piksel untuk 7 halaman publik, `/admin/login`, serta daftar dan form admin tiruan mencatat **0 overflow ke samping** dan seluruh tombol/tautan/input mandiri berukuran minimal 44 piksel (termasuk seluruh 13 tombol toolbar editor Tiptap yang berukuran 44x44 piksel).
- **Aksesibilitas inti dan gerak ringan:** Seluruh pasangan warna teks (`on-surface`, `on-surface-variant`, `primary`, `on-sky`, `on-sky-variant`, `success`, `error`) lulus WCAG AA (`>= 4,5:1`) dan seluruh garis batas input form (`border-outline`) lulus kontras non-teks (`3,63:1`). Menu seluler, akordeon Anggota Parlemen (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter`, `Space`, `aria-expanded`, `aria-controls`), dan `<dialog>` pembaca PDF (`aria-modal`, `aria-labelledby`, `Escape`, pengembalian fokus) bekerja baik lewat keyboard. `prefers-reduced-motion` didukung penuh di `src/app/globals.css:427-444`.
- **Performa dasar dan pemisahan bundel:** Font `Figtree` dan `Inter` memakai `next/font/google` (`display: "swap"`) sehingga terunduh lokal saat build tanpa permintaan ke Google saat runtime. `next/image` digunakan pada semua gambar publik dengan `sizes` sesuai dan `priority` hanya untuk gambar utama detail pengumuman. Google Maps `<iframe>` sudah memakai `loading="lazy"`. Seluruh 10 Server Action mutasi (3 pengumuman, 4 anggota, 3 produk hukum) memanggil `updateTag()` dengan tag yang tepat. Tidak ada pemanggilan `cookies()` di rute publik. Editor Tiptap (593,5 KiB mentah / 186,8 KiB gzip) dan klien browser Supabase (419,9 KiB mentah / 118,3 KiB gzip) terisolasi hanya di rute form admin terkait dan tidak bocor ke halaman publik.

---

## Ringkasan Teknis per Bidang Audit

### A. Keamanan

#### Inventaris Proteksi Admin (Poin 7)

Lapisan 1: `src/proxy.ts` (`matcher: ["/admin", "/admin/:path*"]`) memeriksa sesi memakai `supabase.auth.getUser()` dan mengalihkan ke `/admin/login` bila tidak ada pengguna terautentikasi.
Lapisan 2: `src/app/admin/(panel)/layout.tsx:45` memanggil `await pastikanAdmin()` (yang juga memakai `getUser()` di `src/lib/auth.ts`), diikuti pemeriksaan ulang di awal setiap halaman dan Server Action:

| Jenis | Rute atau Fungsi | Berkas dan Baris | Memanggil `pastikanAdmin()` paling awal? |
| --- | --- | --- | --- |
| Layout panel | `PengawalPanelAdmin` | `src/app/admin/(panel)/layout.tsx:45` | Ya |
| Halaman | `/admin` | `src/app/admin/(panel)/page.tsx:60` | Ya |
| Halaman | `/admin/pengumuman` | `src/app/admin/(panel)/pengumuman/page.tsx:239` | Ya |
| Halaman | `/admin/pengumuman/baru` | `src/app/admin/(panel)/pengumuman/baru/page.tsx:49` | Ya |
| Halaman | `/admin/pengumuman/[id]/ubah` | `src/app/admin/(panel)/pengumuman/[id]/ubah/page.tsx:92` | Ya |
| Halaman | `/admin/anggota` | `src/app/admin/(panel)/anggota/page.tsx:248` | Ya |
| Halaman | `/admin/anggota/baru` | `src/app/admin/(panel)/anggota/baru/page.tsx:50` | Ya |
| Halaman | `/admin/anggota/[id]/ubah` | `src/app/admin/(panel)/anggota/[id]/ubah/page.tsx:97` | Ya |
| Halaman | `/admin/produk-hukum` | `src/app/admin/(panel)/produk-hukum/page.tsx:250` | Ya |
| Halaman | `/admin/produk-hukum/baru` | `src/app/admin/(panel)/produk-hukum/baru/page.tsx:58` | Ya |
| Halaman | `/admin/produk-hukum/[id]/ubah` | `src/app/admin/(panel)/produk-hukum/[id]/ubah/page.tsx:102` | Ya |
| Server Action | `buatPengumuman` | `src/app/admin/(panel)/pengumuman/actions.ts:169` | Ya |
| Server Action | `perbaruiPengumuman` | `src/app/admin/(panel)/pengumuman/actions.ts:287` | Ya |
| Server Action | `hapusPengumuman` | `src/app/admin/(panel)/pengumuman/actions.ts:444` | Ya |
| Server Action | `buatAnggota` | `src/app/admin/(panel)/anggota/actions.ts:271` | Ya |
| Server Action | `perbaruiAnggota` | `src/app/admin/(panel)/anggota/actions.ts:389` | Ya |
| Server Action | `hapusAnggota` | `src/app/admin/(panel)/anggota/actions.ts:585` | Ya |
| Server Action | `geserAnggota` | `src/app/admin/(panel)/anggota/actions.ts:676` | Ya |
| Server Action | `mintaIzinUnggahPdf` | `src/app/admin/(panel)/produk-hukum/actions.ts:307` | Ya |
| Server Action | `buatProdukHukum` | `src/app/admin/(panel)/produk-hukum/actions.ts:341` | Ya |
| Server Action | `perbaruiProdukHukum` | `src/app/admin/(panel)/produk-hukum/actions.ts:488` | Ya |
| Server Action | `hapusProdukHukum` | `src/app/admin/(panel)/produk-hukum/actions.ts:684` | Ya |
| Server Action | `keluarAdmin` | `src/app/admin/(panel)/actions.ts:6-15` | Tidak (aman, hanya `signOut` lalu alihkan ke `/admin/login`; dicatat di `SEC-06`) |
| Server Action | `masukAdmin` | `src/app/admin/login/actions.ts:50` | Tidak (sengaja, aksi login publik) |

Hasil uji `curl.exe -sI` tanpa login di mode produksi (`http://localhost:3005`):
- `/admin` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/pengumuman` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/pengumuman/baru` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/anggota` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/anggota/baru` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/produk-hukum` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/produk-hukum/baru` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`
- `/admin/produk-hukum/22222222-2222-4222-8222-222222222201/ubah` -> `HTTP/1.1 307 Temporary Redirect`, `location: /admin/login`

#### Header Keamanan HTTP (Poin 8)

Pemeriksaan respons produksi pada `/`, `/produk-hukum`, `/admin/login`, dan `/admin`:

| Header / Tanda | Status Saat Ini | Keterangan |
| --- | --- | --- |
| `X-Content-Type-Options` | Belum ada | Perlu `nosniff`. |
| `Referrer-Policy` | Belum ada | Perlu `strict-origin-when-cross-origin`. |
| `X-Frame-Options` / CSP `frame-ancestors` | Belum ada | Perlu proteksi clickjacking (`SAMEORIGIN` atau `frame-ancestors 'self'`). |
| `Permissions-Policy` | Belum ada | Perlu membatasi kamera, mikrofon, dan geolokasi. |
| `Content-Security-Policy` | Belum ada | Perlu disusun hati-hati agar peta Google Maps dan PDF Supabase tetap berfungsi. |
| `Strict-Transport-Security` | Belum ada | Umumnya dipasang untuk produksi HTTPS (Vercel juga menyediakan opsi/header HSTS, tetapi belum diatur di `next.config.ts`). |
| `X-Powered-By` | Ada (`Next.js`) | Sebaiknya dimatikan lewat `poweredByHeader: false`. |
| Tanda `noindex` di admin | Sebagian ada | Meta HTML `<meta name="robots" content="noindex, nofollow">` sudah ada lewat `src/app/admin/layout.tsx:4-9` dan terverifikasi di `/admin/login`, tetapi header HTTP `X-Robots-Tag` belum dipasang pada respons `/admin*` (termasuk pengalihan 307). |

#### Aturan Akses Database dan Storage (Poin 9)

Sumber: `supabase/migrations/0001_skema_awal.sql` dan `supabase/migrations/0002_hak_akses_tabel.sql`.

| Objek | Jenis | RLS Aktif | `SELECT` | `INSERT` | `UPDATE` | `DELETE` | Catatan Pembatas & Risiko |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `public.pengumuman` | Tabel | Ya (baris 105) | `anon, authenticated` (`using (true)`) | `authenticated` (`with check (true)`) | `authenticated` (`using (true)`, `with check (true)`) | `authenticated` (`using (true)`) | Hak tulis `anon` dicabut di `0002`; belum ada `CHECK` panjang judul/slug non-kosong; kebijakan tulis `using (true)` terlalu longgar bila pendaftaran umum menyala. |
| `public.anggota` | Tabel | Ya (baris 106) | `anon, authenticated` (`using (true)`) | `authenticated` (`with check (true)`) | `authenticated` (`using (true)`, `with check (true)`) | `authenticated` (`using (true)`) | Sudah ada 3 `CHECK` jabatan & komisi (baris 29-39); belum ada indeks unik parsial untuk jabatan tunggal (Ketua, Sekretaris, Bendahara, 1 Ketua per komisi) dan `CHECK` panjang nama. |
| `public.produk_hukum` | Tabel | Ya (baris 107) | `anon, authenticated` (`using (true)`) | `authenticated` (`with check (true)`) | `authenticated` (`using (true)`, `with check (true)`) | `authenticated` (`using (true)`) | Sudah ada `CHECK` jenis dan tahun 1900-2100 (baris 51-56); belum ada `CHECK` panjang judul/nomor/format `file_url`. |
| `foto-anggota` | Bucket publik | Ya (`storage.objects`) | `anon, authenticated` | `authenticated` | `authenticated` | `authenticated` | Batas 2 MB (`2097152` byte), MIME `image/jpeg`, `image/png`, `image/webp`. |
| `gambar-pengumuman` | Bucket publik | Ya (`storage.objects`) | `anon, authenticated` | `authenticated` | `authenticated` | `authenticated` | Batas 2 MB (`2097152` byte), MIME `image/jpeg`, `image/png`, `image/webp`. |
| `dokumen-hukum` | Bucket publik | Ya (`storage.objects`) | `anon, authenticated` | `authenticated` | `authenticated` | `authenticated` | Batas 10 MB (`10485760` byte), MIME `application/pdf`. |

Catatan penting: Pengaturan **"pendaftaran pengguna baru dimatikan"** berada di dasbor Supabase Auth dan **tidak bisa diperiksa oleh agent**.

---

### B. SEO dan Berbagi Tautan (Poin 12)

Hasil inspeksi HTML mode produksi (`http://localhost:3005`):

| Rute | Status | `lang` | `title` & `description` Unik | `canonical` | `og:*` & `twitter:*` | `h1` & Urutan Heading (DOM) |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 200 | `id` | Ya | Belum ada | Belum ada | 1 `h1`, urutan valid (`h1 -> h2 -> h3`) |
| `/tentang` | 200 | `id` | Ya | Belum ada | Belum ada | 1 `h1`, urutan valid (`h1 -> h2 -> h3`) |
| `/anggota-parlemen` | 200 | `id` | Ya | Belum ada | Belum ada | 1 `h1`, urutan valid (`h1 -> h2 -> h3 -> h4`) |
| `/produk-hukum` | 200 | `id` | Ya | Belum ada | Belum ada | 1 `h1`, **melompati `h2`** (`h1 -> h3`) |
| `/pengumuman` | 200 | `id` | Ya | Belum ada | Belum ada | 1 `h1`, **melompati `h2`** (`h1 -> h3`) |
| `/pengumuman/dummy-pengumuman-01` | 200 | `id` | Ya | Relatif (`/pengumuman/...`) | `og:title`, `og:description`, `og:type`, `og:url` (relatif), `twitter:card=summary` (tanpa `og:image` karena data dummy tanpa gambar) | 1 `h1`, urutan valid (`h1 -> h2` footer) |
| `/mipa-mendengar` | 200 | `id` | Ya | Belum ada | Belum ada | 1 `h1`, urutan valid (`h1 -> h2 -> h3`) |
| `/admin/login` | 200 | `id` | Ya | Tidak perlu | Tidak perlu | 1 `h1`, `robots="noindex, nofollow"` |
| `/pengumuman/slug-tidak-ada` | **200** | `id` | Ya | Tidak ada | Tidak ada | 1 `h1` di DOM (`Halaman tidak ditemukan`), **2 meta robots** (`noindex` dan `noindex, nofollow`) |
| `/robots.txt` | **404** | - | - | - | - | Berkas belum ada |
| `/sitemap.xml` | **404** | - | - | - | - | Berkas belum ada |

Semua halaman memakai `favicon.ico` bawaan Next.js (15.086 byte dari commit awal) dan tidak memiliki `<meta name="theme-color">`.

---

### C & D. Aksesibilitas, Kontras, Responsif, dan Kondisi Khusus (Poin 13, 14, 15)

#### Hasil Pemeriksaan Kontras (`contrast-check.py`)

- **Lulus WCAG AA teks normal (`>= 4,5:1`):** `#0b1220` di `#fcfcfe` (`18,27:1`), `#0b1220` di `#ffffff` (`18,72:1`), `#5a6475` di `#fcfcfe` (`5,83:1`), `#5a6475` di `#ffffff` (`5,98:1`), `#5a6475` di `#eef2f8` (`5,32:1`), `#1257e3` di `#fcfcfe` (`5,86:1`), `#1257e3` di `#ffffff` (`6,00:1`), `#1257e3` di `#dcebfd` (`4,96:1`), `#ffffff` di `#1552c8` (`6,83:1`), `#ffffff` di `#1b63d6` (`5,52:1`), `#edf4ff` di `#1552c8` (`6,18:1`), `#edf4ff` di `#1b63d6` (`4,99:1`), `#c5221f` di `#fde7e5` (`4,90:1`), `#c5221f` di `#ffffff` (`5,80:1`), `#176b39` di `#dff5e4` (`5,73:1`), `#ffe4e1` di `#0b1220` (`15,55:1`).
- **Lulus non-teks (`>= 3,0:1`):** Garis tepi input form `--color-outline` (`#7c8799`) di `#ffffff` (`3,63:1`) dan di `#fcfcfe` (`3,54:1`); token ini tidak pernah dipakai untuk warna teks.
- **Perlu perhatian:** Garis tepi tombol sekunder `--color-hairline-strong` (`rgba(11, 18, 32, 0.16)` di atas `#ffffff` setara `#d8d9dc`) hanya `1,41:1` (`A11Y-03`), dan warna gradasi bawah hero `--color-sky-low` (`#4a90ea`) memiliki kontras `3,25:1` terhadap putih dan `2,93:1` terhadap `#edf4ff`, namun saat ini dibatasi untuk area lengkung bawah (72% sampai 100% di `src/app/globals.css:251-259`) sehingga teks hero berada di zona aman `sky-top..sky`.

#### Ringkasan Uji Browser (320, 375, 768, 1280, 1920 px)

- **7 halaman publik + `/admin/login` (mode produksi):** 0 overflow ke samping, 0 gambar rusak pada data saat ini, 0 galat konsol, seluruh tombol dan tautan mandiri berukuran minimal 44x44 px (satu tautan inline dalam paragraf `/pengumuman/dummy-pengumuman-01` setinggi ~19-21 px mengikuti tinggi baris teks, yang memang dikecualikan oleh WCAG 2.5.8). Menu seluler (320 & 375 px), akordeon keyboard `/anggota-parlemen`, dialog PDF `/produk-hukum`, dan urutan Tab `/admin/login` semuanya lulus.
- **Uji kondisi khusus & komponen admin pada rute sementara `/uji-sementara` (telah dihapus):**
  - Daftar kosong (pengumuman, produk hukum, anggota) dan kondisi kosong nyata `/produk-hukum?jenis=peraturan&tahun=2020`: tampil rapi, 0 overflow, ada tombol `Atur ulang`.
  - Foto kosong (`null`): `FotoAnggota` dan `GambarPengumuman` menampilkan placeholder SVG rapi.
  - Judul dan nama sangat panjang (termasuk kata panjang tanpa spasi) pada komponen publik dan daftar admin (`DaftarPengumumanAdmin`, `DaftarAnggotaAdmin`, `DaftarProdukHukumAdmin`) serta 3 form admin (`FormPengumuman` + toolbar Tiptap, `FormAnggota`, `FormProdukHukum`): 0 overflow pada 320 sampai 1920 px, seluruh 50 kontrol interaktif berukuran minimal 44x44 px.
  - **Gambar gagal dimuat (HTTP 404):** Baik `FotoAnggota` maupun `GambarPengumuman` menampilkan ikon gambar rusak bawaan browser tanpa jatuh kembali ke placeholder SVG (`UX-01`).
- **Halaman `not-found`, `error`, dan `loading` (Poin 15):** Halaman `not-found.tsx` sudah tersedia dan rapi berbahasa Indonesia untuk akar, `(publik)`, `admin/(panel)`, `admin/(panel)/anggota`, dan `admin/(panel)/produk-hukum`. Keadaan muat ditangani lewat `<Suspense fallback>` dengan kerangka berlabel `role="status"` (sesuai pola PPR Next.js 16 tanpa `loading.tsx`). Namun belum ada satu pun berkas `error.tsx` atau `global-error.tsx` (`UX-02`).

---

### E. Performa (Poin 16)

#### Tabel Rute dari `npm run build` dan Ukuran JavaScript per Rute

Catatan dokumentasi Next.js 16: pada Next.js 16.5.0 dengan Turbopack, keluaran stdout `npm run build` tidak lagi mencetak kolom "First Load JS" seperti versi lama, sehingga ukuran JS di bawah diukur langsung dari berkas hasil build di `.next/static/chunks/` (total 22 berkas JS = 1.523,9 KiB mentah; 1 berkas CSS = 60,1 KiB mentah):
- **JS Khusus Klien Rute** berasal dari `.next/server/app/**/page_client-reference-manifest.js`.
- **Total JS Awal HTML** berasal dari seluruh tag `<script src="/_next/static/chunks/...">` pada respons HTML produksi (sudah mencakup runtime bersama Next.js 16 dan React 19).

| Rute | Tipe Build Next.js 16 | JS Khusus Klien Rute (Mentah / Gzip) | Total JS Awal HTML Produksi (Mentah / Gzip) | Perkiraan Kueri Supabase (Saat Cache Miss) |
| --- | --- | --- | --- | --- |
| `/` | `◐` Prerender sebagian (PPR) | 43,2 KiB / 14,6 KiB | 589,2 KiB / 185,7 KiB | 2 (`ambilPimpinanBeranda`, `ambilPengumumanTerbaru`) |
| `/tentang` | `○` Statis | 28,8 KiB / 9,0 KiB | 574,8 KiB / 180,2 KiB | 0 |
| `/anggota-parlemen` | `◐` Prerender sebagian (PPR) | 53,6 KiB / 17,6 KiB | 599,6 KiB / 188,8 KiB | 1 (`ambilAnggotaParlemen`) |
| `/produk-hukum` | `◐` Prerender sebagian (PPR) | 33,8 KiB / 10,6 KiB | 579,8 KiB / 181,8 KiB | 2 (`ambilProdukHukum`, `ambilTahunProdukHukum`) |
| `/pengumuman` | `◐` Prerender sebagian (PPR) | 43,2 KiB / 14,6 KiB | 589,2 KiB / 185,7 KiB | 1 (atau 2 jika halaman melewati batas) |
| `/pengumuman/[slug]` | `◐` Prerender sebagian (PPR) | 43,2 KiB / 14,6 KiB | 589,2 KiB / 185,7 KiB | 1 (digabung oleh `"use cache"` antara `generateMetadata` & konten) |
| `/mipa-mendengar` | `○` Statis | 28,8 KiB / 9,0 KiB | 574,8 KiB / 180,2 KiB | 0 |
| `/admin/login` | `○` Statis | 41,2 KiB / 13,7 KiB | 587,2 KiB / 184,9 KiB | 0 saat muat awal |
| `/admin` | `◐` Prerender sebagian (PPR) | 37,9 KiB / 12,9 KiB | Dialihkan 307 tanpa login | 1 sesi (`getUser`) + 3 hitung baris |
| `/admin/pengumuman` | `◐` Prerender sebagian (PPR) | 42,9 KiB / 14,8 KiB | Dialihkan 307 tanpa login | 1 sesi + 1 daftar |
| `/admin/pengumuman/baru` & `[id]/ubah` | `◐` Prerender sebagian (PPR) | 593,5 KiB / 186,8 KiB (Tiptap) | Dialihkan 307 tanpa login | 1 sesi (+ 1 detail saat ubah) |
| `/admin/anggota` | `◐` Prerender sebagian (PPR) | 68,9 KiB / 23,0 KiB | Dialihkan 307 tanpa login | 1 sesi + 1 daftar |
| `/admin/anggota/baru` & `[id]/ubah` | `◐` Prerender sebagian (PPR) | 189,6 KiB / 59,3 KiB | Dialihkan 307 tanpa login | 1 sesi (+ 1 detail saat ubah) |
| `/admin/produk-hukum` | `◐` Prerender sebagian (PPR) | 43,0 KiB / 14,9 KiB | Dialihkan 307 tanpa login | 1 sesi + 1 daftar |
| `/admin/produk-hukum/baru` & `[id]/ubah` | `◐` Prerender sebagian (PPR) | 419,9 KiB / 118,3 KiB (Supabase client) | Dialihkan 307 tanpa login | 1 sesi (+ 1 detail saat ubah) |
| `/_not-found` | `○` Statis | 28,8 KiB / 9,0 KiB | - | 0 |
| `src/proxy.ts` | `ƒ` Proxy (Middleware) | - | - | 1 (`getUser` hanya pada `/admin*`) |

#### Tag Cache dan Penyegaran Otomatis

- `pengumuman`: dipakai oleh `ambilPengumumanTerbaru`, `ambilPengumumanHalaman`, `ambilPengumumanBySlug`; disegarkan oleh `buatPengumuman`, `perbaruiPengumuman`, `hapusPengumuman` (`3/3`).
- `anggota`: dipakai oleh `ambilPimpinanBeranda`, `ambilAnggotaParlemen`; disegarkan oleh `buatAnggota`, `perbaruiAnggota`, `hapusAnggota`, `geserAnggota` (`4/4`).
- `produk-hukum`: dipakai oleh `ambilProdukHukumTanpaKataKunci`, `ambilTahunProdukHukum` (pencarian kata kunci `q` sengaja tidak di-cache); disegarkan oleh `buatProdukHukum`, `perbaruiProdukHukum`, `hapusProdukHukum` (`3/3`).
- `cookies()`: hanya dipanggil di `src/lib/supabase/server.ts:23` dan tidak pernah diimpor oleh halaman publik mana pun.
- **Lighthouse:** Tidak teruji karena CLI `lighthouse` tidak terpasang di lingkungan kerja (pemasangan paket dilarang pada audit ini).

---

## (b) Tabel Temuan Audit (Urut dari Tingkat Tertinggi)

| ID | Area | Tingkat | Deskripsi | Bukti | Saran Perbaikan (1 kalimat) | Perlu Uji Pemilik |
| --- | --- | --- | --- | --- | --- | --- |
| `SEC-01` | Keamanan | Tinggi | Belum ada header keamanan HTTP (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` / `frame-ancestors`, `Permissions-Policy`, `Content-Security-Policy`, `Strict-Transport-Security`, dan `X-Robots-Tag` pada `/admin`), serta `X-Powered-By: Next.js` masih dikirim. | `next.config.ts:1-32` tidak mendefinisikan `headers()` maupun `poweredByHeader: false`; `curl.exe -sI http://localhost:3005/`, `/admin/login`, dan `/admin`. | Tambahkan `poweredByHeader: false` dan konfigurasi `headers()` di `next.config.ts` untuk header keamanan standar serta `X-Robots-Tag: noindex, nofollow` pada rute `/admin/:path*`. | Ya |
| `SEC-02` | Keamanan | Tinggi | Kebijakan RLS tulis (`INSERT`, `UPDATE`, `DELETE`) pada tabel `pengumuman`, `anggota`, `produk_hukum`, dan `storage.objects` memakai `using (true)` / `with check (true)` untuk semua peran `authenticated`, sehingga sangat bergantung pada matinya pendaftaran umum di dasbor Supabase. | `supabase/migrations/0001_skema_awal.sql:116-185` dan `231-256`. | Pastikan pendaftaran pengguna umum di dasbor Supabase Auth tetap mati dan pertimbangkan pembatasan kebijakan tulis RLS khusus identitas atau klaim peran admin. | Ya |
| `SEO-01` | SEO & Berbagi Tautan | Tinggi | Berkas `robots.txt` dan `sitemap.xml` belum tersedia sehingga keduanya mengembalikan HTTP 404, dan rute `/admin` belum dilarang lewat `robots.txt`. | Tidak ada `src/app/robots.ts` maupun `src/app/sitemap.ts`; `curl.exe -sI http://localhost:3005/robots.txt` dan `/sitemap.xml` menghasilkan `HTTP/1.1 404 Not Found`. | Buat `src/app/robots.ts` (yang memblokir `/admin` dan mencantumkan sitemap) serta `src/app/sitemap.ts` (yang memuat seluruh rute publik termasuk slug pengumuman dari database). | Ya |
| `SEO-02` | SEO & Berbagi Tautan | Tinggi | `metadataBase` belum ditetapkan di layout akar sehingga tag `canonical` dan `og:url` di `/pengumuman/[slug]` dirender sebagai path relatif tanpa nama domain. | `src/app/layout.tsx:17-21`; HTML produksi `/pengumuman/dummy-pengumuman-01` memuat `canonical="/pengumuman/dummy-pengumuman-01"` dan `og:url="/pengumuman/dummy-pengumuman-01"`. | Tetapkan `metadataBase` di `src/app/layout.tsx` menggunakan alamat domain produksi resmi (melalui variabel lingkungan URL situs). | Ya |
| `CNT-01` | Isi & Kesiapan Rilis | Tinggi | Konten dan konfigurasi penting masih placeholder atau dummy: `NEXT_PUBLIC_GOOGLE_FORM_URL` belum terisi sehingga tombol MIPA Mendengar tidak tampil, peta Google Maps kosong, media sosial mengarah ke beranda platform umum, logo masih cincin sementara, dan data dummy masih aktif di database. | `src/lib/situs.ts:19-43`, `src/components/beranda/hero.tsx:15,30`, `src/content/tentang.ts`, `src/content/komisi.ts`, `src/content/mipa-mendengar.ts`, dan HTML produksi `/mipa-mendengar` (`Formulir akan segera tersedia.`). | Ganti seluruh aset, teks placeholder, tautan resmi, isi `NEXT_PUBLIC_GOOGLE_FORM_URL` serta peta Google Maps, dan bersihkan data serta PDF dummy sebelum peluncuran. | Ya |
| `SEC-03` | Keamanan | Sedang | Komponen publik `PimpinanParlemen`, `DaftarAnggota`, dan `KartuPengumuman` meneruskan `foto_url` dan `gambar_url` mentah dari database ke `next/image` tanpa validasi `validasiUrlFotoAnggota()` atau `validasiUrlGambarPengumuman()`. | `src/components/beranda/pimpinan-parlemen.tsx:120-125`, `src/components/anggota/daftar-anggota.tsx:36-41,59-64`, dan `src/components/kartu-pengumuman.tsx:24-28`. | Validasi `foto_url` dan `gambar_url` menggunakan helper di `src/lib/berkas.ts` sebelum diberikan ke komponen gambar agar URL tak dikenal jatuh aman ke placeholder. | Tidak |
| `SEC-04` | Keamanan | Sedang | Sumber `<iframe>` peta Google Maps di footer tidak divalidasi protokol `https:` maupun host resminya dan belum memasang atribut `sandbox`. | `src/components/footer.tsx:71,143-152`. | Validasi `DATA_SITUS.petaEmbedUrl` agar hanya menerima URL `https:` dari domain embed Google Maps sebelum merender `<iframe>` peta di `Footer`. | Ya |
| `SEC-05` | Keamanan (Database) | Sedang | Aturan satu pemegang jabatan tunggal (Ketua, Sekretaris, Bendahara, dan 1 Ketua per komisi) serta batas panjang/non-kosong teks belum dijaga di level skema database (hanya di kode aplikasi). | `supabase/migrations/0001_skema_awal.sql:9-57` (belum ada indeks unik parsial di `anggota` dan `CHECK` panjang pada ketiga tabel). | Tambahkan migrasi baru berisi indeks unik parsial untuk jabatan tunggal di tabel `anggota` serta batasan `CHECK` dasar pada kolom teks utama ketiga tabel. | Ya |
| `SEO-03` | SEO & Berbagi Tautan | Sedang | Enam dari tujuh halaman publik (`/`, `/tentang`, `/anggota-parlemen`, `/produk-hukum`, `/pengumuman`, `/mipa-mendengar`) belum memiliki `canonical`, `openGraph`, dan `twitter`, sementara `/pengumuman/[slug]` belum mengatur `openGraph.siteName`, `locale`, maupun `twitter.card: "summary_large_image"` saat ada gambar. | Hasil HTML produksi `audit_http.py` (6 halaman menampilkan `canonical=[]`, `og=[]`, `twitter=[]`); `src/app/(publik)/pengumuman/[slug]/page.tsx:72-88`. | Lengkapi default `openGraph` dan `twitter` di `src/app/layout.tsx`, pasang `alternates.canonical` unik pada tiap halaman publik, dan gunakan `summary_large_image` di detail pengumuman bergambar. | Ya |
| `SEO-04` | SEO & Berbagi Tautan | Sedang | Halaman detail pengumuman dengan slug yang tidak ditemukan mengembalikan status `HTTP 200` (soft 404 akibat streaming `<Suspense>` PPR) dan menyisipkan dua tag `<meta name="robots">` (`noindex` dan `noindex, nofollow`). | `curl.exe -sI http://localhost:3005/pengumuman/slug-tidak-ada` menghasilkan `HTTP/1.1 200 OK`; HTML memuat `robots=['noindex', 'noindex, nofollow']`; `src/app/(publik)/pengumuman/[slug]/page.tsx:57-63`. | Hapus duplikasi tag meta `robots` dan pertimbangkan pemeriksaan slug sebelum streaming bila status HTTP 404 murni diperlukan untuk pengindeksan mesin pencari. | Tidak |
| `SEO-05` | SEO & Berbagi Tautan | Sedang | `src/app/favicon.ico` masih memakai ikon bawaan instalasi awal `create-next-app`, belum memakai logo DPM FMIPA. | `git log --oneline -- src/app/favicon.ico` hanya mencatat commit awal `af0391e` (ukuran 15.086 byte). | Ganti `src/app/favicon.ico` dan tambahkan ikon aplikasi (`icon.png` / `apple-icon.png`) berbasis logo resmi DPM FMIPA. | Ya |
| `A11Y-01` | Aksesibilitas & SEO | Sedang | Urutan heading pada konten utama halaman `/produk-hukum` dan `/pengumuman` melompati `<h2>` (langsung dari `<h1>` ke daftar kartu `<h3>`). | Uji DOM browser dan HTML produksi pada `/produk-hukum` (`src/components/produk-hukum/daftar-dokumen-hukum.tsx:127`) dan `/pengumuman` (`src/components/kartu-pengumuman.tsx:38`). | Tambahkan heading `<h2>` berkelas `sr-only` sebelum daftar atau ubah judul kartu di halaman daftar menjadi `<h2>` agar urutan heading runtut. | Tidak |
| `A11Y-02` | Aksesibilitas | Sedang | Beberapa tombol dan tautan publik memakai label generik tanpa konteks tujuan bagi pembaca layar (`Baca`, `Unduh` berulang per dokumen, `Lihat semua`, `Pelajari selengkapnya`, serta tautan media sosial `target="_blank"` tanpa keterangan tab baru). | `src/components/produk-hukum/daftar-dokumen-hukum.tsx:146,154`, `src/components/beranda/informasi-terbaru.tsx:126`, `src/components/beranda/mipa-mendengar.tsx:31`, dan `src/components/footer.tsx:104-112`. | Tambahkan teks `sr-only` atau `aria-label` deskriptif yang menyertakan judul dokumen/tujuan serta keterangan pembukaan tab baru pada tautan eksternal footer. | Tidak |
| `UX-01` | Kondisi Khusus & UI | Sedang | `FotoAnggota` dan `GambarPengumuman` tidak menangani galat muat gambar (`onError`), sehingga URL gambar yang gagal dimuat (404/jaringan putus) memunculkan ikon gambar rusak alih-alih jatuh ke placeholder SVG. | `src/components/foto-anggota.tsx:54-67`, `src/components/gambar-pengumuman.tsx:47-63`, dan tangkapan layar uji browser `/uji-sementara`. | Bungkus `<Image>` di `FotoAnggota` dan `GambarPengumuman` dengan komponen klien kecil yang mengganti tampilan ke placeholder SVG saat `onError` terjadi. | Tidak |
| `UX-02` | Penanganan Galat | Sedang | Belum ada berkas batas galat (`error.tsx` maupun `global-error.tsx`) di rute publik maupun admin, sehingga galat tak terduga di luar `try/catch` lokal jatuh ke tampilan galat standar Next.js berbahasa Inggris. | Tidak ditemukan berkas `error.tsx` atau `global-error.tsx` di seluruh `src/app/`. | Buat `src/app/error.tsx`, `src/app/global-error.tsx`, dan `src/app/admin/(panel)/error.tsx` berbahasa Indonesia tanpa pesan teknis dan dilengkapi tombol muat ulang. | Tidak |
| `SEO-06` | SEO & PWA | Rendah | Meta `theme-color` belum diatur lewat ekspor `viewport` di `src/app/layout.tsx`. | `src/app/layout.tsx:1-34` dan HTML produksi semua halaman (`theme=[]`). | Ekspor `export const viewport: Viewport = { themeColor: "#1552c8" }` di `src/app/layout.tsx`. | Tidak |
| `A11Y-03` | Aksesibilitas | Rendah | Garis tepi tombol sekunder (`border-hairline-strong`, `rgba(11, 18, 32, 0.16)` di atas putih, rasio `1,41:1`) berada di bawah kontras batas non-teks WCAG 2.1 SC 1.4.11 (`3,0:1`), meski teks tombol di dalamnya sudah sangat jelas (`18,72:1`). | `src/app/globals.css:37` dan `python .agents/skills/antislop-human/contrast-check.py #d8d9dc #ffffff` (`1,41:1`). | Tingkatkan kontras garis tepi tombol sekunder (mendekati `--color-outline`) atau beri warna latar ringan bila ingin memenuhi batas non-teks minimal 3:1. | Tidak |
| `A11Y-04` | Aksesibilitas | Rendah | Tautan `"Lewati ke konten"` di `Header` publik belum menyertakan kelas `motion-reduce:transition-none` (meski aturan global `globals.css:441` tetap menonaktifkannya), dan `/admin/login` tidak menyertakan tautan lewati ke konten (wajar karena hanya memiliki satu `<main>`). | `src/components/header.tsx:337-342` dibanding `src/app/admin/(panel)/layout.tsx:104-109`; `src/app/admin/login/page.tsx:13-22`. | Tambahkan `motion-reduce:transition-none` pada tautan lewati ke konten di `src/components/header.tsx` agar seragam dengan panel admin. | Tidak |
| `SEC-06` | Keamanan | Rendah | Server Action `keluarAdmin` tidak memanggil `pastikanAdmin()` sebelum `supabase.auth.signOut()` (tidak berisiko keamanan karena membersihkan sesi kosong bersifat aman lalu mengalihkan ke `/admin/login`). | `src/app/admin/(panel)/actions.ts:6-15`. | Pertahankan perilaku saat ini dan tambahkan komentar singkat bahwa `keluarAdmin` memang aman dipanggil untuk memastikan cookie sesi selalu dibersihkan. | Tidak |
| `HYG-01` | Kebersihan Proyek | Rendah | Lima berkas SVG bawaan template `create-next-app` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) masih tertinggal di `public/` tanpa dipakai, dan komentar bawaan `/* config options here */` masih ada di `next.config.ts`. | `public/{file,globe,next,vercel,window}.svg` (commit `af0391e`) dan `next.config.ts:4`. | Hapus lima berkas SVG template yang tidak dipakai di `public/` dan hapus komentar sisa template di `next.config.ts:4`. | Tidak |
| `PERF-01` | Performa & Skalabilitas | Rendah | Halaman `/produk-hukum` memuat maksimal 100 dokumen dalam satu daftar tanpa pembagian halaman, dan pencarian kata kunci tidak di-cache (sudah terdokumentasi). | `src/lib/data/produk-hukum.ts:14,84` (`BATAS_PRODUK_HUKUM = 100`) dan `CATATAN-PENTING.md:91`. | Tambahkan pembagian halaman di `/produk-hukum` apabila arsip dokumen resmi kelak mendekati atau melebihi 100 berkas. | Tidak |

---

## (c) Daftar "Tidak Teruji oleh Agent"

1. **Pengaturan pendaftaran umum dan email di dasbor Supabase Auth:** Status saklar *Allow new users to sign up* dan *Enable email provider* berada di dasbor Supabase dan tidak bisa dibaca oleh agent.
2. **Alur autentikasi dan CRUD sungguhan di panel admin:** Login admin, tombol Keluar, tambah/ubah/hapus pengumuman, anggota, produk hukum, unggah gambar/PDF sungguhan ke Supabase Storage, penghapusan berkas lama, dan penyegaran cache nyata setelah penyimpanan tidak diuji karena agent tidak memegang kredensial admin dan audit melarang penulisan/pengunggahan ke Supabase.
3. **Uji penolakan tulis API Supabase dengan kunci anon:** Tidak mengirim permintaan tulis (`POST`/`PATCH`/`DELETE`) langsung ke endpoint Supabase REST/Storage karena audit melarang penulisan ke Supabase (aturan RLS dan `GRANT`/`REVOKE` diverifikasi lewat file migrasi).
4. **Skor Lighthouse (Mode Mobile produksi):** Tidak dapat dijalankan pada `/`, `/pengumuman`, `/anggota-parlemen`, dan `/produk-hukum` karena alat CLI `lighthouse` tidak terpasang di lingkungan kerja (`which lighthouse` kosong, `npx --no-install lighthouse` gagal) dan audit melarang pemasangan paket baru.
5. **Pengujian di perangkat HP sungguhan (Chrome, Firefox, Safari) dan jaringan seluler:** Perilaku PDF tertanam di `<dialog>`, tombol `Unduh` lintas domain, editor Tiptap, tombol `Naik`/`Turun` anggota, dan unggah PDF 5 sampai 10 MB di jaringan seluler perlu diuji langsung oleh pemilik di HP nyata.
6. **Pratinjau gambar Open Graph pada pengumuman bergambar di mode produksi:** Saat audit, seluruh 12 pengumuman dummy di database tidak memiliki `gambar_url`, sehingga keluaran `<meta property="og:image">` pada `/pengumuman/[slug]` hanya diverifikasi dari kode sumber (`src/app/(publik)/pengumuman/[slug]/page.tsx:69,84-86`).
7. **Deployment Vercel, domain produksi, HTTPS, dan efektivitas cache di lingkungan Vercel:** Proyek belum di-deploy (Tahap 8), sehingga domain aktif, HTTPS, header produksi Vercel, pratinjau tautan di WhatsApp/media sosial, dan penyegaran `updateTag()` di Vercel belum bisa diuji.

---

## (d) Status Daftar Periksa Sebelum Rilis (`PERENCANAAN.md` Bagian 12)

| No | Butir Daftar Periksa (`PERENCANAAN.md` Bagian 12) | Status | Bukti Singkat |
| --- | --- | --- | --- |
| 1 | Semua halaman terbuka dan tidak ada tautan rusak. | LULUS | Seluruh 7 halaman publik dan 16 tautan internal unik yang dirayapi di mode produksi mengembalikan HTTP 200 tanpa galat konsol (catatan: `/robots.txt` dan `/sitemap.xml` masih 404, dicatat di `SEO-01`). |
| 2 | Tampilan rapi di HP, tablet, dan laptop. | LULUS | Uji browser pada lebar 320, 375, 768, 1280, dan 1920 px di 7 halaman publik, `/admin/login`, serta daftar dan form admin tiruan mencatat 0 overflow ke samping dan kontrol mandiri minimal 44 px (tetap perlu verifikasi di HP sungguhan). |
| 3 | Tujuh foto pimpinan tampil benar di Beranda. | GAGAL | Beranda masih menampilkan 7 kartu pimpinan dummy berakhiran `(Dummy)`; hanya 1 kartu memiliki foto uji sementara 6 lainnya masih placeholder kosong. |
| 4 | Anggota Parlemen menampilkan pimpinan dan empat komisi dengan benar. | LULUS | Struktur pimpinan dan 4 komisi dengan filter chip serta akordeon keyboard tampil dan berfungsi benar di semua lebar layar (penggantian data dummy dinilai pada butir 12). |
| 5 | PDF produk hukum bisa dibaca langsung dan bisa diunduh. | LULUS | Tombol `Baca` membuka `<dialog>` dengan `<iframe>` PDF dari Storage dan tombol `Unduh` mengarah ke URL Storage dengan parameter `?download=...` (perlu uji ulang di browser HP sungguhan). |
| 6 | Pencarian dan filter produk hukum bekerja. | LULUS | Pencarian kata kunci (`q`), filter `jenis`, dan `tahun` bekerja lewat parameter URL; hasil kosong pada `/produk-hukum?jenis=peraturan&tahun=2020` tampil rapi dengan tombol `Atur ulang`. |
| 7 | Tombol MIPA Mendengar membuka Google Form yang benar. | GAGAL | Halaman `/mipa-mendengar` di mode produksi saat ini menampilkan teks cadangan `"Formulir akan segera tersedia."` karena `NEXT_PUBLIC_GOOGLE_FORM_URL` belum diisi tautan Google Form resmi. |
| 8 | Peta Google Maps menunjuk lokasi sekretariat yang benar. | GAGAL | `DATA_SITUS.petaEmbedUrl` di `src/lib/situs.ts:43` masih kosong `""`, sehingga footer menampilkan placeholder `"Peta lokasi sekretariat akan segera tersedia."`. |
| 9 | Halaman admin tidak bisa dibuka tanpa login. | LULUS | Uji `curl` tanpa login di mode produksi pada 8 rute `/admin*` seluruhnya mengembalikan `HTTP 307` ke `/admin/login`, diperkuat `src/proxy.ts` dan `pastikanAdmin()` di 10/10 halaman serta 11/11 aksi tulis. |
| 10 | Pendaftaran umum di Supabase sudah dimatikan. | TIDAK TERUJI OLEH AGENT (perlu pemilik) | Pengaturan berada di dasbor Supabase Auth dan tidak dapat diperiksa oleh agent. |
| 11 | Aturan akses database sudah aktif di semua tabel dan bucket. | LULUS | Terkonfirmasi pada `supabase/migrations/0001_skema_awal.sql:105-256` dan `0002_hak_akses_tabel.sql:1-23` (RLS aktif pada 3 tabel dan 3 bucket, `anon` hanya `SELECT`; verifikasi status proyek daring tetap perlu pemilik). |
| 12 | Semua teks dummy sudah diganti data asli. | GAGAL | Masih terdapat 12 komentar `TODO`, data dummy `(Dummy)` di database, 4 PDF contoh, teks sementara di `src/content/*`, logo cincin sementara, dan tautan `https://example.com/` di pengumuman dummy. |
| 13 | Judul dan deskripsi halaman terisi, favicon terpasang. | GAGAL | Judul dan deskripsi unik sudah terisi di 7 halaman publik, namun `src/app/favicon.ico` masih ikon bawaan `create-next-app` bukan logo DPM FMIPA, serta `metadataBase`, `sitemap.xml`, dan `robots.txt` belum ada. |
| 14 | Domain aktif dan HTTPS menyala. | TIDAK TERUJI OLEH AGENT (perlu pemilik) | Proyek masih berada pada tahap audit lokal sebelum deployment Tahap 8 di Vercel. |

---

## (e) Daftar Tautan Eksternal dan Isi Placeholder atau Dummy (Poin 17)

### 1. Seluruh Tautan Internal yang Dirayapi dari Halaman Publik

Semua 16 tautan internal unik yang ditemukan pada HTML produksi 7 halaman publik (`/`, `/tentang`, `/anggota-parlemen`, `/produk-hukum`, `/pengumuman`, `/pengumuman?halaman=2`, `/pengumuman/dummy-pengumuman-01` sampai `/pengumuman/dummy-pengumuman-09`, `/mipa-mendengar`) mengembalikan `HTTP 200 OK` dan mengarah ke halaman yang benar. Tidak ada tautan internal yang rusak.

### 2. Tautan Eksternal pada Halaman Publik

| Lokasi | Tujuan Tautan | Atribut Keamanan | Status Saat Ini |
| --- | --- | --- | --- |
| Footer (semua halaman publik), `src/lib/situs.ts:26` | `https://www.instagram.com` | `target="_blank" rel="noopener noreferrer"` | **Placeholder** (hanya beranda Instagram, bukan akun DPM FMIPA). |
| Footer (semua halaman publik), `src/lib/situs.ts:32` | `https://www.youtube.com` | `target="_blank" rel="noopener noreferrer"` | **Placeholder** (hanya beranda YouTube, bukan kanal DPM FMIPA). |
| Footer (semua halaman publik), `src/lib/situs.ts:38` | `https://x.com` | `target="_blank" rel="noopener noreferrer"` | **Placeholder** (hanya beranda X, bukan akun DPM FMIPA). |
| `/mipa-mendengar` & Beranda (`src/components/tombol-form-aspirasi.tsx`) | `NEXT_PUBLIC_GOOGLE_FORM_URL` | `target="_blank" rel="noopener noreferrer"` (saat terisi) | **Belum terisi** (menampilkan teks `"Formulir akan segera tersedia."`). |
| `/pengumuman/dummy-pengumuman-01` (isi HTML dari database) | `https://example.com/` | `target="_blank" rel="noopener noreferrer"` | **Dummy** (tautan contoh di pengumuman dummy). |
| `/produk-hukum` (10 tombol `Unduh`) | `https://<domain-proyek-supabase>.supabase.co/storage/v1/object/public/dokumen-hukum/contoh-*.pdf?download=...` | `rel="noopener noreferrer"` | **Dummy** (4 berkas PDF contoh dipakai bersama oleh 10 baris dummy). |

### 3. Daftar Lengkap Isi dan Aset yang Masih Placeholder atau Dummy

| Kategori | Lokasi Berkas / Sumber | Status Saat Ini |
| --- | --- | --- |
| Logo organisasi | `src/components/header.tsx:30`, `src/components/footer.tsx:82`, `src/components/judul-halaman.tsx:24`, `src/components/beranda/hero.tsx:15` | Masih tanda cincin Clearday sementara (`TODO`). |
| Favicon & ikon starter | `src/app/favicon.ico`, `public/{file,globe,next,vercel,window}.svg` | Masih ikon dan 5 SVG bawaan instalasi awal Next.js. |
| Deskripsi & visual Hero | `src/components/beranda/hero.tsx:30-36` | Masih deskripsi umum sementara (`TODO`), tanpa gambar hero (sesuai keputusan sementara di `CATATAN-PENTING.md`). |
| Alamat sekretariat | `src/lib/situs.ts:19-20` | Masih `"Sekretariat DPM FMIPA, alamat lengkap akan ditambahkan."` (`TODO`). |
| Akun media sosial | `src/lib/situs.ts:21-41` | Masih mengarah ke beranda Instagram, YouTube, dan X (`TODO`). |
| Titik peta Google Maps | `src/lib/situs.ts:42-43` | Masih string kosong `""` (`TODO`). |
| Baris hak cipta footer | `src/components/footer.tsx:184` | Masih teks tetap `"© 2026 DPM FMIPA"` (perlu penyesuaian akhir bila diinginkan). |
| Tautan Google Form MIPA Mendengar | Variabel lingkungan `NEXT_PUBLIC_GOOGLE_FORM_URL` (`src/lib/situs.ts:46-60`) | Belum terisi tautan resmi sehingga tombol aspirasi tidak muncul. |
| Profil, sejarah, visi, misi, tugas & fungsi | `src/content/tentang.ts` | Seluruh teks di halaman `/tentang` masih teks sementara (`TODO`). |
| Nama komisi | `src/content/komisi.ts` | Masih `"Komisi I"` sampai `"Komisi IV"` tanpa nama bidang resmi (`TODO`). |
| Teks halaman MIPA Mendengar | `src/content/mipa-mendengar.ts` | Pengantar, 4 kategori masukan, dan ajakan masih teks sementara (`TODO`). |
| Data anggota di database | Tabel `public.anggota` (dari `supabase/seed/data_dummy.sql`) | Masih berisi data dummy berakhiran `"(Dummy)"` (dan 1 foto uji pada Ketua Komisi I). |
| Data pengumuman di database | Tabel `public.pengumuman` (dari `supabase/seed/data_dummy.sql`) | Masih berisi 12 pengumuman dummy dengan slug `dummy-pengumuman-*`, judul berakhiran `"(Dummy)"`, tanpa gambar, dan memuat tautan `https://example.com/`. |
| Data & berkas produk hukum di database/Storage | Tabel `public.produk_hukum` & bucket `dokumen-hukum` (`supabase/seed/data_dummy_produk_hukum.sql`) | Masih berisi 10 baris dummy berakhiran `"(Dummy)"` yang memakai 4 berkas PDF contoh (`contoh-peraturan.pdf`, `contoh-undang-undang.pdf`, `contoh-ketetapan.pdf`, `contoh-keputusan.pdf`). |
