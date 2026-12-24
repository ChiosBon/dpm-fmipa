import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { validasiUrlFotoAnggota } from "@/lib/berkas";
import { ambilPimpinanBeranda } from "@/lib/data/anggota";
import { labelJabatan, labelKomisi } from "@/lib/label";
import type { Anggota, NomorKomisi } from "@/lib/tipe";
import {
  DaftarPimpinanFlip,
  type DataKartuPimpinan,
} from "./kartu-pimpinan-flip";
import { UngkapGulir } from "./ungkap-gulir";

const JUMLAH_KERANGKA = 7;
// TODO: Ganti periode dan ringkasan peran turunan ini jika kolom khusus ditambahkan di tabel anggota.
const PERIODE_AKTIF = "2026";

function KerangkaPimpinan() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat data pimpinan parlemen...</span>
      <div aria-hidden="true" className="mb-space-base flex justify-end">
        <div className="h-7 w-44 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
      </div>

      <div
        aria-hidden="true"
        className="mx-auto grid w-full max-w-[292px] grid-cols-1 gap-x-6 gap-y-9 sm:max-w-[608px] sm:grid-cols-2 md:max-w-[912px] md:grid-cols-3 lg:hidden"
      >
        {Array.from({ length: JUMLAH_KERANGKA }).map((_, indeks) => (
          <div
            key={indeks}
            className="h-[372px] rounded-2xl border border-hairline bg-surface-card p-4 sm:h-[384px]"
          >
            <div className="h-[208px] w-full rounded-xl bg-surface-tray motion-safe:animate-pulse sm:h-[218px]" />
            <div className="mt-space-md flex flex-col gap-space-sm">
              <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-4 w-3/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            </div>
          </div>
        ))}
      </div>

      <div aria-hidden="true" className="hidden flex-col gap-y-14 lg:flex">
        <div className="flex justify-center gap-6 pt-[42px] xl:gap-7">
          {Array.from({ length: 3 }).map((_, indeks) => (
            <div
              key={indeks}
              className="h-[396px] w-[calc((100%-72px)/4)] rounded-2xl border border-hairline bg-surface-card p-4 xl:w-[calc((100%-84px)/4)]"
            >
              <div className="h-[232px] w-full rounded-xl bg-surface-tray motion-safe:animate-pulse" />
              <div className="mt-space-md flex flex-col gap-space-sm">
                <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-4 w-3/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-6 pt-[42px] xl:gap-7">
          {Array.from({ length: 4 }).map((_, indeks) => (
            <div
              key={indeks}
              className="h-[396px] w-[calc((100%-72px)/4)] rounded-2xl border border-hairline bg-surface-card p-4 xl:w-[calc((100%-84px)/4)]"
            >
              <div className="h-[232px] w-full rounded-xl bg-surface-tray motion-safe:animate-pulse" />
              <div className="mt-space-md flex flex-col gap-space-sm">
                <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-4 w-3/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PesanGagalPimpinan() {
  return (
    <div
      role="alert"
      className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2"
    >
      <div className="flex flex-col items-center gap-space-sm rounded-lg border border-error/25 bg-error-container px-space-lg py-space-xl text-center">
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-surface-card text-error"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" />
          </svg>
        </span>
        <p className="font-heading text-title-sm text-error">
          Data pimpinan parlemen tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongPimpinan() {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Data pimpinan parlemen belum tersedia
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Susunan pimpinan dan ketua komisi akan ditampilkan di sini setelah
          data kepengurusan ditambahkan.
        </p>
      </div>
    </div>
  );
}

const RINGKASAN_JABATAN_INTI: Record<string, string> = {
  ketua:
    "Memimpin koordinasi parlemen mahasiswa, menjaga arah kerja legislatif, serta mewakili lembaga di tingkat fakultas.",
  sekretaris:
    "Mengelola administrasi kesekretariatan, penjadwalan rapat pimpinan, dan dokumentasi risalah resmi lembaga.",
  bendahara:
    "Menyusun perencanaan anggaran kegiatan parlemen dan memastikan tata kelola keuangan berjalan transparan.",
};

const RINGKASAN_KOMISI: Record<NomorKomisi, string> = {
  1: "Mengawal perumusan peraturan mahasiswa dan kajian hukum kelembagaan di lingkungan FMIPA.",
  2: "Menghimpun aspirasi mahasiswa FMIPA serta memfasilitasi forum dengar pendapat secara berkala.",
  3: "Melaksanakan fungsi pengawasan terhadap program kerja eksekutif dan penggunaan anggaran mahasiswa.",
  4: "Mengembangkan komunikasi publik, dokumentasi kegiatan parlemen, dan hubungan antarlembaga.",
};

function buatRingkasanPeran(orang: Anggota): string {
  if (orang.jabatan in RINGKASAN_JABATAN_INTI) {
    return RINGKASAN_JABATAN_INTI[orang.jabatan];
  }
  if (orang.jabatan === "ketua_komisi" && orang.komisi) {
    return RINGKASAN_KOMISI[orang.komisi];
  }
  return "Mengemban tugas perwakilan mahasiswa dalam menjalankan fungsi legislasi, pengawasan, dan aspirasi.";
}

async function DaftarPimpinan() {
  // Tunda pembacaan database ke waktu permintaan agar cangkang statis tetap ter-prerender.
  await connection();

  let pimpinan: Anggota[];
  try {
    pimpinan = await ambilPimpinanBeranda();
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalPimpinan />;
  }

  if (pimpinan.length === 0) {
    return <PesanKosongPimpinan />;
  }

  const daftarKartu: DataKartuPimpinan[] = pimpinan.map((orang, indeks) => ({
    id: orang.id,
    kode: String(indeks + 1).padStart(2, "0"),
    nama: orang.nama,
    jabatan: labelJabatan(orang.jabatan, orang.komisi),
    kelompok: orang.jabatan === "ketua_komisi" ? "komisi" : "inti",
    unit:
      orang.jabatan === "ketua_komisi" && orang.komisi
        ? labelKomisi(orang.komisi)
        : "Pimpinan Inti",
    periode: PERIODE_AKTIF,
    ringkasan: buatRingkasanPeran(orang),
    fotoUrl: validasiUrlFotoAnggota(orang.foto_url),
  }));

  return (
    <div>
      <div className="mb-space-base flex justify-end">
        <span className="inline-flex items-center rounded-pill border border-[#dbe4f0] bg-surface-card px-3.5 py-1.5 text-[12px] font-semibold tabular-nums lining-nums text-on-surface-variant shadow-xs">
          {String(pimpinan.length).padStart(2, "0")} pimpinan aktif di daftar
        </span>
      </div>

      <DaftarPimpinanFlip pimpinan={daftarKartu} />
    </div>
  );
}

export function PimpinanParlemen() {
  return (
    <section
      aria-labelledby="judul-pimpinan-parlemen"
      className="mx-auto w-full max-w-container px-space-base py-space-xxxl sm:px-space-lg md:px-space-xl md:py-[80px] lg:py-space-section"
    >
      <UngkapGulir>
        <div className="grid gap-space-md md:grid-cols-12 md:items-end md:gap-space-xl">
          <div className="md:col-span-7">
            <h2
              id="judul-pimpinan-parlemen"
              className="font-heading text-headline leading-[1.1] tracking-[-0.025em] text-on-surface"
            >
              Pimpinan Parlemen
              <span className="block text-primary">
                di balik DPM FMIPA.
              </span>
            </h2>
          </div>

          <p className="max-w-[420px] text-body-lg text-on-surface-variant md:col-span-5 md:ml-auto md:text-right">
            Susunan pimpinan inti dan ketua komisi DPM FMIPA periode berjalan.
          </p>
        </div>
      </UngkapGulir>

      <UngkapGulir delayMs={90} className="mt-space-lg md:mt-space-xl">
        <Suspense fallback={<KerangkaPimpinan />}>
          <DaftarPimpinan />
        </Suspense>
      </UngkapGulir>

      <div className="mt-space-xl flex flex-col items-center justify-between gap-space-base pt-space-sm sm:flex-row md:mt-space-xxl">
        <p className="text-[13px] font-medium text-on-surface-variant">
          <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">
            Arahkan kursor ke kartu untuk melihat detail peran
          </span>
          <span className="[@media(hover:hover)_and_(pointer:fine)]:hidden">
            Ketuk kartu untuk melihat detail peran
          </span>
        </p>

        <Link
          href="/anggota-parlemen"
          className="group inline-flex min-h-11 items-center gap-1.5 rounded-xs px-space-sm text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover active:text-primary-pressed"
        >
          <span className="clearday-footer-link-label">
            Lihat semua anggota
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="transition-transform duration-150 ease-clearday group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          >
            <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
