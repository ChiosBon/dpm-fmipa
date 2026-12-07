import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { JudulHalaman } from "@/components/judul-halaman";
import { KartuPengumuman } from "@/components/kartu-pengumuman";
import { NavigasiHalaman } from "@/components/navigasi-halaman";
import {
  ambilPengumumanHalaman,
  type HasilPengumumanHalaman,
} from "@/lib/data/pengumuman";

export const metadata: Metadata = {
  title: "Pengumuman | DPM FMIPA",
  description:
    "Daftar pengumuman, berita, dan informasi resmi Dewan Perwakilan Mahasiswa FMIPA.",
  alternates: {
    canonical: "/pengumuman",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "Pengumuman | DPM FMIPA",
    description:
      "Daftar pengumuman, berita, dan informasi resmi Dewan Perwakilan Mahasiswa FMIPA.",
    url: "/pengumuman",
  },
};

const PER_HALAMAN = 9;
const GRID_PENGUMUMAN =
  "grid grid-cols-1 gap-space-base sm:gap-space-lg md:grid-cols-2 lg:grid-cols-3";

type SearchParamsObj = Record<string, string | string[] | undefined>;

function parseNomorHalaman(nilai: string | string[] | undefined): number {
  const teks = (Array.isArray(nilai) ? nilai[0] : nilai)?.trim() ?? "";
  if (!/^[1-9]\d*$/.test(teks)) {
    return 1;
  }

  const angka = Number.parseInt(teks, 10);
  return Number.isSafeInteger(angka) && angka >= 1 ? angka : 1;
}

function KerangkaDaftarPengumuman() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat daftar pengumuman...</span>
      <div aria-hidden="true">
        <div className={GRID_PENGUMUMAN}>
          {Array.from({ length: PER_HALAMAN }).map((_, indeks) => (
            <div key={indeks} className="min-w-0 rounded-xl bg-surface-tray p-2">
              <div className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg">
                <div className="aspect-video w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
                <div className="mt-space-base flex flex-col gap-space-sm">
                  <div className="h-4 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-6 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-4 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-4 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-space-xl flex flex-col items-center gap-space-base md:mt-space-xxl">
          <div className="h-4 w-32 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="flex items-center gap-space-sm">
            <div className="h-11 w-28 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-11 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-11 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-28 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PesanGagalPengumuman() {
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
          Daftar pengumuman tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongPengumuman() {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada pengumuman.
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Berita dan informasi resmi DPM FMIPA akan ditampilkan di sini setelah
          dipublikasikan.
        </p>
      </div>
    </div>
  );
}

async function KontenDaftarPengumuman({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  // Tunda pembacaan searchParams dan database ke dalam Suspense agar cangkang statis tetap ter-prerender.
  await connection();
  const params = await searchParams;
  const halamanDiminta = parseNomorHalaman(params.halaman);

  let hasil: HasilPengumumanHalaman;
  try {
    hasil = await ambilPengumumanHalaman(halamanDiminta, PER_HALAMAN);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalPengumuman />;
  }

  if (hasil.item.length === 0) {
    return <PesanKosongPengumuman />;
  }

  const totalHalaman = Math.ceil(hasil.total / PER_HALAMAN);

  return (
    <section aria-labelledby="judul-daftar-pengumuman">
      <h2 id="judul-daftar-pengumuman" className="sr-only">
        Daftar Pengumuman
      </h2>

      <div className={GRID_PENGUMUMAN}>
        {hasil.item.map((item) => (
          <KartuPengumuman key={item.id} pengumuman={item} />
        ))}
      </div>

      <NavigasiHalaman
        halamanSaatIni={hasil.halaman}
        totalHalaman={totalHalaman}
        dasarPath="/pengumuman"
      />
    </section>
  );
}

export default function PengumumanPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  return (
    <>
      <JudulHalaman
        judulAwal="Pengumuman"
        pengantar="Berita dan informasi resmi mengenai kegiatan serta sidang DPM FMIPA."
      />

      <div className="mx-auto w-full max-w-container px-space-base pt-space-xl pb-space-xxxl sm:px-space-lg md:px-space-xl md:pt-space-xxl lg:pb-space-section">
        <Suspense fallback={<KerangkaDaftarPengumuman />}>
          <KontenDaftarPengumuman searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
