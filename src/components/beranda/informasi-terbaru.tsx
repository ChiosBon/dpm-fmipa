import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { KartuPengumuman } from "@/components/kartu-pengumuman";
import { ambilPengumumanTerbaru } from "@/lib/data/pengumuman";
import type { Pengumuman } from "@/lib/tipe";

const GRID_PENGUMUMAN =
  "grid grid-cols-1 gap-space-base sm:gap-space-lg md:grid-cols-2 lg:grid-cols-3";

const JUMLAH_PENGUMUMAN = 3;

function KerangkaInformasiTerbaru() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat informasi terbaru...</span>
      <div aria-hidden="true" className={GRID_PENGUMUMAN}>
        {Array.from({ length: JUMLAH_PENGUMUMAN }).map((_, indeks) => (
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
      <div
        aria-hidden="true"
        className="mt-space-xl flex justify-center md:mt-space-xxl"
      >
        <div className="h-12 w-36 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

function PesanGagalInformasi() {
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
          Informasi terbaru tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongInformasi() {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada pengumuman terbaru
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Berita dan informasi resmi DPM FMIPA akan ditampilkan di sini setelah
          dipublikasikan.
        </p>
      </div>
    </div>
  );
}

async function DaftarInformasiTerbaru() {
  // Tunda pembacaan database ke waktu permintaan agar cangkang statis tetap ter-prerender.
  await connection();

  let daftar: Pengumuman[];
  try {
    daftar = await ambilPengumumanTerbaru(JUMLAH_PENGUMUMAN);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalInformasi />;
  }

  if (daftar.length === 0) {
    return <PesanKosongInformasi />;
  }

  return (
    <>
      <div className={GRID_PENGUMUMAN}>
        {daftar.map((item) => (
          <KartuPengumuman key={item.id} pengumuman={item} />
        ))}
      </div>

      <div className="mt-space-xl flex justify-center md:mt-space-xxl">
        <Link
          href="/pengumuman"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface"
        >
          Lihat semua
          <span className="sr-only"> pengumuman</span>
        </Link>
      </div>
    </>
  );
}

export function InformasiTerbaru() {
  return (
    <section
      aria-labelledby="judul-informasi-terbaru"
      className="mx-auto w-full max-w-container px-space-base sm:px-space-lg md:px-space-xl"
    >
      <div className="border-t border-hairline py-space-xxxl md:py-[80px] lg:py-space-section">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-space-base text-center">
          <h2
            id="judul-informasi-terbaru"
            className="font-heading text-headline text-on-surface"
          >
            Informasi{" "}
            <span className="whitespace-nowrap text-primary">Terbaru</span>
          </h2>
          <p className="max-w-[560px] text-body-lg text-on-surface-variant">
            Berita dan pengumuman terkini dari kegiatan serta sidang DPM FMIPA.
          </p>
        </div>

        <div className="mt-space-xl md:mt-space-xxl">
          <Suspense fallback={<KerangkaInformasiTerbaru />}>
            <DaftarInformasiTerbaru />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
