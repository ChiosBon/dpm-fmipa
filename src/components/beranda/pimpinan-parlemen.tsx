import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FotoAnggota } from "@/components/foto-anggota";
import { validasiUrlFotoAnggota } from "@/lib/berkas";
import { ambilPimpinanBeranda } from "@/lib/data/anggota";
import { labelJabatan } from "@/lib/label";
import type { Anggota } from "@/lib/tipe";

const GRID_KARTU =
  "grid grid-cols-2 gap-space-md sm:gap-space-base md:grid-cols-3 lg:grid-cols-4 lg:gap-space-lg";

const JUMLAH_KERANGKA = 7;

function KerangkaPimpinan() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat data pimpinan parlemen...</span>
      <div aria-hidden="true" className={GRID_KARTU}>
        {Array.from({ length: JUMLAH_KERANGKA }).map((_, indeks) => (
          <div
            key={indeks}
            className="min-w-0 rounded-lg bg-surface-tray p-1.5 sm:rounded-xl sm:p-2"
          >
            <div className="flex h-full flex-col rounded-md border border-hairline bg-surface-card p-2.5 sm:rounded-lg sm:p-4">
              <div className="aspect-[4/5] w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
              <div className="mt-space-md flex flex-col gap-space-sm">
                <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-4 w-3/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
        ))}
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

  return (
    <div className={GRID_KARTU}>
      {pimpinan.map((orang) => {
        const jabatanTeks = labelJabatan(orang.jabatan, orang.komisi);

        return (
          <div
            key={orang.id}
            className="min-w-0 rounded-lg bg-surface-tray p-1.5 sm:rounded-xl sm:p-2"
          >
            <article className="flex h-full flex-col rounded-md border border-hairline bg-surface-card p-2.5 sm:rounded-lg sm:p-4">
              <FotoAnggota
                fotoUrl={validasiUrlFotoAnggota(orang.foto_url)}
                nama={orang.nama}
                jabatan={jabatanTeks}
                ukuran="standar"
              />
              <div className="mt-space-md flex flex-1 flex-col gap-space-xs text-left">
                <h3 className="line-clamp-2 break-words font-heading text-[15px] leading-[1.3] font-semibold tracking-[-0.01em] text-on-surface sm:text-title-sm">
                  {orang.nama}
                </h3>
                <p className="text-caption text-on-surface-variant sm:text-label">
                  {jabatanTeks}
                </p>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}

export function PimpinanParlemen() {
  return (
    <section
      aria-labelledby="judul-pimpinan-parlemen"
      className="mx-auto w-full max-w-container px-space-base py-space-xxxl sm:px-space-lg md:px-space-xl md:py-[80px] lg:py-space-section"
    >
      <div className="mx-auto flex max-w-[760px] flex-col items-center gap-space-base text-center">
        <h2
          id="judul-pimpinan-parlemen"
          className="font-heading text-headline text-on-surface"
        >
          Pimpinan <span className="whitespace-nowrap text-primary">Parlemen</span>
        </h2>
        <p className="max-w-[560px] text-body-lg text-on-surface-variant">
          Susunan pimpinan inti dan ketua komisi DPM FMIPA periode berjalan.
        </p>
      </div>

      <div className="mt-space-xl md:mt-space-xxl">
        <Suspense fallback={<KerangkaPimpinan />}>
          <DaftarPimpinan />
        </Suspense>
      </div>

      <div className="mt-space-xl flex justify-center md:mt-space-xxl">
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
            className="transition-transform duration-150 ease-clearday group-hover:translate-x-1"
          >
            <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
