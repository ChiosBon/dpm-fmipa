import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DaftarAnggota } from "@/components/anggota/daftar-anggota";
import { JudulHalaman } from "@/components/judul-halaman";
import {
  ambilAnggotaParlemen,
  type StrukturAnggotaParlemen,
} from "@/lib/data/anggota";

export const metadata: Metadata = {
  title: "Anggota Parlemen | DPM FMIPA",
  description:
    "Susunan pimpinan dan anggota komisi Dewan Perwakilan Mahasiswa FMIPA periode berjalan.",
  alternates: {
    canonical: "/anggota-parlemen",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "Anggota Parlemen | DPM FMIPA",
    description:
      "Susunan pimpinan dan anggota komisi Dewan Perwakilan Mahasiswa FMIPA periode berjalan.",
    url: "/anggota-parlemen",
  },
};

function KerangkaAnggotaParlemen() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat data anggota parlemen...</span>
      <div aria-hidden="true">
        <div className="mb-space-xl flex flex-wrap gap-space-sm md:mb-space-xxl">
          {[84, 102, 98, 102, 106, 104].map((lebar, indeks) => (
            <div
              key={indeks}
              style={{ width: `${lebar}px` }}
              className="h-11 rounded-pill bg-surface-tray motion-safe:animate-pulse"
            />
          ))}
        </div>

        <div className="mb-space-xxl md:mb-space-xxxl">
          <div className="mb-space-lg h-7 w-32 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="grid grid-cols-1 gap-space-base sm:grid-cols-2 sm:gap-space-lg md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, indeks) => (
              <div
                key={indeks}
                className="min-w-0 rounded-xl bg-surface-tray p-2"
              >
                <div className="flex flex-col rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg">
                  <div className="aspect-[4/5] w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
                  <div className="mt-space-base flex flex-col gap-space-sm">
                    <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                    <div className="h-4 w-2/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-space-lg h-7 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
            <div className="overflow-hidden rounded-lg border border-hairline bg-surface-card">
              <div className="flex min-h-16 items-center justify-between px-space-base py-space-base sm:px-space-lg sm:py-5">
                <div className="flex items-center gap-space-md">
                  <div className="h-4 w-6 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-5 w-24 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-6 w-20 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="h-8 w-8 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
              </div>

              <div className="border-t border-hairline px-space-base py-space-base sm:px-space-lg sm:py-space-lg">
                <div className="grid grid-cols-2 gap-space-md sm:gap-space-base md:grid-cols-3 lg:grid-cols-4 lg:gap-space-lg">
                  {Array.from({ length: 4 }).map((_, indeks) => (
                    <div
                      key={indeks}
                      className="flex flex-col rounded-md border border-hairline bg-surface p-2.5 sm:rounded-lg sm:p-3.5"
                    >
                      <div className="aspect-[4/5] w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
                      <div className="mt-space-md flex flex-col gap-space-sm">
                        <div className="h-4 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                        <div className="h-4 w-3/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {Array.from({ length: 3 }).map((_, indeks) => (
                <div
                  key={indeks}
                  className="flex min-h-16 items-center justify-between border-t border-hairline px-space-base py-space-base sm:px-space-lg sm:py-5"
                >
                  <div className="flex items-center gap-space-md">
                    <div className="h-4 w-6 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                    <div className="h-5 w-24 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                    <div className="h-6 w-20 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                  </div>
                  <div className="h-8 w-8 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PesanGagalAnggota() {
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
          Data anggota parlemen tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

async function KontenAnggotaParlemen() {
  // Tunda pembacaan database ke waktu permintaan agar cangkang statis tetap ter-prerender.
  await connection();

  let data: StrukturAnggotaParlemen;
  try {
    data = await ambilAnggotaParlemen();
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalAnggota />;
  }

  return <DaftarAnggota data={data} />;
}

export default function AnggotaParlemenPage() {
  return (
    <>
      <JudulHalaman
        judulAwal="Anggota"
        judulAksen="Parlemen"
        pengantar="Susunan pimpinan dan anggota komisi Dewan Perwakilan Mahasiswa FMIPA pada periode berjalan."
      />

      <div className="mx-auto w-full max-w-container px-space-base pt-space-xl pb-space-xxxl sm:px-space-lg md:px-space-xl md:pt-space-xxl lg:pb-space-section">
        <Suspense fallback={<KerangkaAnggotaParlemen />}>
          <KontenAnggotaParlemen />
        </Suspense>
      </div>
    </>
  );
}
