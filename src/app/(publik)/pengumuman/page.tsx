import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { UngkapGulir } from "@/components/beranda/ungkap-gulir";
import {
  KartuPengumuman,
  KartuPengumumanUtama,
} from "@/components/kartu-pengumuman";
import { NavigasiHalaman } from "@/components/navigasi-halaman";
import { TombolMuatUlang } from "@/components/tombol-muat-ulang";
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

type SearchParamsObj = Record<string, string | string[] | undefined>;

function parseNomorHalaman(nilai: string | string[] | undefined): number {
  const teks = (Array.isArray(nilai) ? nilai[0] : nilai)?.trim() ?? "";
  if (!/^[1-9]\d*$/.test(teks)) {
    return 1;
  }

  const angka = Number.parseInt(teks, 10);
  return Number.isSafeInteger(angka) && angka >= 1 ? angka : 1;
}

function KerangkaKartu({ jumlah }: { jumlah: number }) {
  return (
    <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: jumlah }).map((_, indeks) => (
        <div key={indeks} className="min-w-0 rounded-[26px] bg-surface-tray p-1.5">
          <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-hairline bg-surface-card">
            <div className="aspect-[16/10] w-full bg-tint motion-safe:animate-pulse" />
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              <div className="h-4 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-6 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-4 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-4 w-3/4 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function KerangkaDaftarPengumuman() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat daftar pengumuman...</span>
      <div aria-hidden="true">
        <div className="relative z-20 -mt-12 md:-mt-16">
          <div className="rounded-[30px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md">
            <div className="grid grid-cols-1 overflow-hidden rounded-[24px] border border-[#dce8fb] bg-surface-card lg:grid-cols-12">
              <div className="aspect-[16/10] w-full bg-tint motion-safe:animate-pulse lg:col-span-7 lg:aspect-auto lg:min-h-[340px]" />
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-9">
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="h-6 w-20 rounded-pill bg-tint motion-safe:animate-pulse" />
                    <div className="h-4 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  </div>
                  <div className="h-8 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-8 w-3/4 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-4 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-4 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="h-5 w-36 rounded-xs bg-tint motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-space-xxl mb-space-lg space-y-3 md:mt-[72px] md:mb-space-xl">
          <div className="h-6 w-28 rounded-pill bg-tint motion-safe:animate-pulse" />
          <div className="h-9 w-64 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        </div>

        <KerangkaKartu jumlah={6} />
      </div>
    </div>
  );
}

function PesanGagalPengumuman() {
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
          Daftar pengumuman tidak dapat dimuat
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

function PesanKosongPengumuman() {
  return (
    <div className="relative z-20 mx-auto -mt-10 max-w-[560px] rounded-[28px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md md:-mt-12">
      <div className="rounded-[22px] border border-[#dce8fb] bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada pengumuman.
        </p>
        <p className="mt-space-sm text-body text-[#475569]">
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
  const adalahHalamanPertama = hasil.halaman === 1;

  if (adalahHalamanPertama) {
    const [utama, ...sisa] = hasil.item;
    const pakaiSorotanDua =
      sisa.length === 2 || sisa.length === 5 || sisa.length >= 8;
    const sorotan = pakaiSorotanDua
      ? sisa.slice(0, 2)
      : sisa.length === 4
        ? sisa
        : [];
    const arsip = pakaiSorotanDua
      ? sisa.slice(2)
      : sisa.length === 4
        ? []
        : sisa;

    return (
      <section aria-labelledby="judul-daftar-pengumuman">
        <h2 id="judul-daftar-pengumuman" className="sr-only">
          Daftar Pengumuman
        </h2>

        {/* Berita utama mengambang di pertemuan lengkung langit Clearday */}
        <div className="relative z-20 -mt-12 md:-mt-16">
          <KartuPengumumanUtama pengumuman={utama} />
        </div>

        {sisa.length > 0 ? (
          <div className="mt-space-xxl md:mt-[72px]">
            <UngkapGulir>
              <div className="mb-space-lg flex flex-wrap items-end justify-between gap-space-base md:mb-space-xl">
                <div>
                  <span className="inline-flex items-center rounded-pill bg-tint px-3.5 py-1 text-[12px] font-semibold text-[#0e3a9c]">
                    Arsip Berita
                  </span>
                  <h3 className="mt-3 font-heading text-headline text-on-surface">
                    Pengumuman{" "}
                    <span className="whitespace-nowrap text-primary">
                      Lainnya
                    </span>
                  </h3>
                  <span
                    aria-hidden="true"
                    className="mt-3.5 block h-[3px] w-12 rounded-full bg-primary"
                  />
                </div>

                <span className="inline-flex items-center gap-2 rounded-pill bg-surface-tray px-4 py-2 text-[13px] font-medium tabular-nums lining-nums text-[#475569]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-primary"
                  />
                  <span>{hasil.total} publikasi resmi</span>
                </span>
              </div>
            </UngkapGulir>

            {sorotan.length > 0 ? (
              <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
                {sorotan.map((item, indeks) => (
                  <UngkapGulir
                    key={item.id}
                    delayMs={(indeks % 2) * 70}
                    className="h-full"
                  >
                    <KartuPengumuman pengumuman={item} varian="sorotan" />
                  </UngkapGulir>
                ))}
              </div>
            ) : null}

            {arsip.length > 0 ? (
              <div
                className={`${sorotan.length > 0 ? "mt-space-lg " : ""}grid ${
                  arsip.length === 1
                    ? "max-w-[560px] grid-cols-1 gap-space-lg"
                    : "grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {arsip.map((item, indeks) => (
                  <UngkapGulir
                    key={item.id}
                    delayMs={(indeks % 3) * 65}
                    className="h-full"
                  >
                    <KartuPengumuman pengumuman={item} />
                  </UngkapGulir>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <NavigasiHalaman
          halamanSaatIni={hasil.halaman}
          totalHalaman={totalHalaman}
          dasarPath="/pengumuman"
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="judul-daftar-pengumuman">
      <h2 id="judul-daftar-pengumuman" className="sr-only">
        Daftar Pengumuman
      </h2>

      {/* Bilah status arsip untuk halaman 2 dan seterusnya */}
      <div className="relative z-20 -mt-10 mb-space-xl md:-mt-12 md:mb-space-xxl">
        <div className="rounded-[26px] bg-white/45 p-1.5 shadow-float ring-1 ring-white/60 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#dce8fb] bg-surface-card px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-pill bg-tint px-3 py-1 text-[12px] font-semibold text-[#0e3a9c]">
                Arsip Pengumuman
              </span>
              <span className="font-sans text-label font-medium tabular-nums lining-nums text-on-surface">
                Halaman {hasil.halaman} dari {totalHalaman}
              </span>
            </div>

            <span className="inline-flex items-center gap-2 text-[13px] font-medium tabular-nums lining-nums text-[#475569]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-primary"
              />
              <span>{hasil.total} publikasi resmi</span>
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3">
        {hasil.item.map((item, indeks) => (
          <UngkapGulir
            key={item.id}
            delayMs={(indeks % 3) * 65}
            className="h-full"
          >
            <KartuPengumuman pengumuman={item} prioritas={indeks === 0} />
          </UngkapGulir>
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
      {/* Kepala halaman Clearday terang dengan motif lembar warta dan gelombang informasi */}
      <section
        aria-labelledby="judul-pengumuman"
        className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[112px] pb-[104px] text-on-sky md:-mt-[94px] md:pt-[136px] md:pb-[132px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.42)_0%,rgba(191,224,255,0)_72%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 360 280"
          fill="none"
          className="pointer-events-none absolute -top-10 -right-10 h-[230px] w-[290px] text-white/14 md:h-[270px] md:w-[340px]"
        >
          <rect
            x="64"
            y="48"
            width="220"
            height="168"
            rx="16"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M90 84h168M90 112h82M90 136h82M90 160h62"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <rect
            x="190"
            y="108"
            width="68"
            height="62"
            rx="8"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="4 5"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 220 220"
          fill="none"
          className="pointer-events-none absolute bottom-6 -left-10 hidden h-[190px] w-[190px] text-white/14 md:block"
        >
          <circle cx="110" cy="110" r="36" stroke="currentColor" strokeWidth="1.25" />
          <circle
            cx="110"
            cy="110"
            r="68"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="5 7"
          />
          <circle cx="110" cy="110" r="98" stroke="currentColor" strokeWidth="1.25" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-base text-center sm:px-space-lg md:px-space-xl">
          <p className="text-[13.5px] font-medium text-on-sky-variant">
            Ruang Berita &amp; Informasi Resmi
          </p>

          <h1
            id="judul-pengumuman"
            className="mt-2.5 max-w-[760px] font-heading text-display text-on-sky"
          >
            Pengumuman
          </h1>

          <p className="mt-3.5 max-w-[580px] text-body-lg text-on-sky-variant">
            Berita, risalah kegiatan, dan informasi resmi Dewan Perwakilan
            Mahasiswa FMIPA.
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
        <Suspense fallback={<KerangkaDaftarPengumuman />}>
          <KontenDaftarPengumuman searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
