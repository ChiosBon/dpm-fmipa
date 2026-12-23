import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DaftarAnggota } from "@/components/anggota/daftar-anggota";
import { TombolMuatUlang } from "@/components/tombol-muat-ulang";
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
        <div className="relative z-20 -mt-10 mb-space-xl md:-mt-12 md:mb-space-xxl">
          <div className="rounded-[26px] bg-white/45 p-1.5 shadow-float ring-1 ring-white/60 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2 rounded-[20px] border border-[#dce8fb] bg-surface-card p-3">
              {[88, 108, 108, 112, 118, 116].map((lebar, indeks) => (
                <div
                  key={indeks}
                  style={{ width: `${lebar}px` }}
                  className="h-11 rounded-pill bg-surface-tray motion-safe:animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mb-space-xxl md:mb-[84px]">
          <div className="mb-space-lg space-y-3 md:mb-space-xl">
            <div className="h-6 w-28 rounded-pill bg-tint motion-safe:animate-pulse" />
            <div className="h-9 w-56 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          </div>

          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 md:grid-cols-3 md:items-end lg:gap-space-xl">
            {Array.from({ length: 3 }).map((_, indeks) => (
              <div
                key={indeks}
                className={`min-w-0 rounded-[28px] bg-surface-tray p-2 ${
                  indeks === 0
                    ? "sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[360px] md:col-span-1 md:max-w-none md:-translate-y-4"
                    : ""
                }`}
              >
                <div className="flex flex-col items-center rounded-[22px] border border-hairline bg-surface-card p-4 sm:p-5">
                  <div className="aspect-[4/4.8] w-full rounded-t-[999px] rounded-b-[18px] bg-surface-tray motion-safe:animate-pulse" />
                  <div className="mt-4 h-6 w-24 rounded-pill bg-tint motion-safe:animate-pulse" />
                  <div className="mt-2.5 h-6 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-space-lg">
          <div className="space-y-3">
            <div className="h-6 w-32 rounded-pill bg-tint motion-safe:animate-pulse" />
            <div className="h-9 w-52 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          </div>

          <div className="rounded-[28px] bg-surface-tray p-1.5 sm:p-2">
            <div className="overflow-hidden rounded-[22px] border border-hairline bg-surface-card">
              <div className="flex min-h-[72px] items-center justify-between px-space-base py-4 sm:px-7 sm:py-5">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="h-10 w-10 rounded-[12px] bg-tint motion-safe:animate-pulse" />
                  <div className="space-y-1.5">
                    <div className="h-6 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                    <div className="h-4 w-40 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  </div>
                </div>
                <div className="h-9 w-9 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
              </div>

              <div className="border-t border-hairline px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-11">
                <div className="grid grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-x-7 lg:grid-cols-4 lg:gap-x-7 xl:gap-x-8">
                  {Array.from({ length: 4 }).map((_, indeks) => (
                    <div key={indeks} className="flex flex-col gap-4">
                      <div className="bingkai-jajar-genjang aspect-[4/4.6] w-full bg-tint motion-safe:animate-pulse" />
                      <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                      <div className="h-4 w-1/2 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {Array.from({ length: 3 }).map((_, indeks) => (
            <div
              key={indeks}
              className="rounded-[28px] bg-surface-tray p-1.5 sm:p-2"
            >
              <div className="flex min-h-[72px] items-center justify-between rounded-[22px] border border-hairline bg-surface-card px-space-base py-4 sm:px-7 sm:py-5">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="h-10 w-10 rounded-[12px] bg-tint motion-safe:animate-pulse" />
                  <div className="h-6 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="h-9 w-9 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PesanGagalAnggota() {
  return (
    <div
      role="alert"
      className="relative z-20 mx-auto -mt-10 max-w-[560px] rounded-[28px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md md:-mt-12"
    >
      <div className="flex flex-col items-center gap-space-sm rounded-[22px] border border-error/25 bg-error-container px-space-lg py-space-xl text-center">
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
        <TombolMuatUlang />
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
      {/* Kepala halaman Clearday terang dengan motif lengkung ruang sidang parlemen */}
      <section
        aria-labelledby="judul-anggota-parlemen"
        className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[112px] pb-[96px] text-on-sky md:-mt-[94px] md:pt-[136px] md:pb-[124px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.42)_0%,rgba(191,224,255,0)_72%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 640 240"
          fill="none"
          className="pointer-events-none absolute bottom-4 left-1/2 h-[200px] w-[520px] -translate-x-1/2 text-white/14 md:h-[240px] md:w-[680px]"
        >
          <path
            d="M40 232 A280 280 0 0 1 600 232"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M110 232 A210 210 0 0 1 530 232"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="5 7"
          />
          <path
            d="M180 232 A140 140 0 0 1 460 232"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <circle cx="320" cy="48" r="3" fill="currentColor" fillOpacity="0.55" />
          <circle cx="144" cy="112" r="2.5" fill="currentColor" fillOpacity="0.45" />
          <circle cx="496" cy="112" r="2.5" fill="currentColor" fillOpacity="0.45" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-base text-center sm:px-space-lg md:px-space-xl">
          <p className="text-[13.5px] font-medium text-on-sky-variant">
            Dewan Perwakilan Mahasiswa FMIPA
          </p>

          <h1
            id="judul-anggota-parlemen"
            className="mt-2.5 max-w-[760px] font-heading text-display text-on-sky"
          >
            Anggota Parlemen
          </h1>

          <p className="mt-3.5 max-w-[580px] text-body-lg text-on-sky-variant">
            Susunan pimpinan inti dan anggota komisi Dewan Perwakilan Mahasiswa
            FMIPA periode berjalan.
          </p>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 84"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-[36px] w-full fill-surface md:h-[58px] lg:h-[72px]"
        >
          <path d="M0 0 Q720 168 1440 0 L1440 84 L0 84 Z" />
        </svg>
      </section>

      <div className="mx-auto w-full max-w-container px-space-base pb-space-xxxl sm:px-space-lg md:px-space-xl lg:pb-space-section">
        <Suspense fallback={<KerangkaAnggotaParlemen />}>
          <KontenAnggotaParlemen />
        </Suspense>
      </div>
    </>
  );
}
