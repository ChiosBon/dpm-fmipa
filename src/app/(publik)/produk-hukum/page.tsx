import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  DaftarDokumenHukum,
  type DokumenSiapTampil,
} from "@/components/produk-hukum/daftar-dokumen-hukum";
import { FormFilterProdukHukum } from "@/components/produk-hukum/form-filter-produk-hukum";
import { TombolMuatUlang } from "@/components/tombol-muat-ulang";
import { buatUrlUnduhDokumen, validasiUrlDokumenHukum } from "@/lib/berkas";
import {
  ambilProdukHukum,
  ambilTahunProdukHukum,
  PANJANG_MAKS_PENCARIAN,
  validasiJenisProdukHukum,
  validasiTahunProdukHukum,
  type HasilProdukHukum,
} from "@/lib/data/produk-hukum";
import { labelJenis } from "@/lib/label";

export const metadata: Metadata = {
  title: "Produk Hukum | DPM FMIPA",
  description:
    "Kumpulan peraturan, undang-undang, ketetapan, dan keputusan Dewan Perwakilan Mahasiswa FMIPA.",
  alternates: {
    canonical: "/produk-hukum",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "Produk Hukum | DPM FMIPA",
    description:
      "Kumpulan peraturan, undang-undang, ketetapan, dan keputusan Dewan Perwakilan Mahasiswa FMIPA.",
    url: "/produk-hukum",
  },
};

type SearchParamsObj = Record<string, string | string[] | undefined>;

function ambilSatuParam(nilai: string | string[] | undefined): string {
  if (Array.isArray(nilai)) {
    return nilai[0] ?? "";
  }
  return nilai ?? "";
}

function KerangkaProdukHukum() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat daftar produk hukum...</span>
      <div aria-hidden="true">
        <div className="relative z-20 -mt-10 mb-space-xl md:-mt-12 md:mb-space-xxl">
          <div className="rounded-[28px] bg-white/45 p-1.5 shadow-float ring-1 ring-white/60 backdrop-blur-md">
            <div className="rounded-[22px] border border-[#dce8fb] bg-surface-card p-4 sm:p-5 lg:p-6">
              <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_188px_auto] lg:items-end">
                <div className="sm:col-span-2 lg:col-span-1">
                  <div className="mb-space-sm h-4 w-36 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-12 w-full rounded-[14px] bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div>
                  <div className="mb-space-sm h-4 w-14 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-12 w-full rounded-[14px] bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse lg:w-28" />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-hairline pt-4">
                {[116, 98, 134, 102, 104].map((lebar, indeks) => (
                  <div
                    key={indeks}
                    style={{ width: `${lebar}px` }}
                    className="h-11 rounded-pill bg-surface-tray motion-safe:animate-pulse"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-space-base h-4 w-44 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        </div>

        <div className="space-y-space-base">
          {Array.from({ length: 4 }).map((_, indeks) => (
            <div key={indeks} className="rounded-[24px] bg-surface-tray p-1.5">
              <div className="flex flex-col gap-space-base rounded-[18px] border border-hairline bg-surface-card p-5 sm:p-6 md:flex-row md:items-center md:justify-between md:gap-space-xl">
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <div className="hidden h-[60px] w-[50px] shrink-0 rounded-[12px] bg-tint motion-safe:animate-pulse sm:block" />
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-24 rounded-pill bg-tint motion-safe:animate-pulse" />
                      <div className="h-7 w-20 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                    </div>
                    <div className="h-6 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                    <div className="h-4 w-2/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  </div>
                </div>
                <div className="grid shrink-0 grid-cols-2 gap-space-sm md:flex">
                  <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse md:w-28" />
                  <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse md:w-28" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PesanGagalProdukHukum() {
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
          Daftar produk hukum tidak dapat dimuat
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

function PesanKosongTabel() {
  return (
    <div className="mx-auto max-w-[560px] rounded-[26px] bg-surface-tray p-2">
      <div className="rounded-[20px] border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada produk hukum yang dipublikasikan.
        </p>
        <p className="mt-space-sm text-body text-[#475569]">
          Dokumen peraturan, undang-undang, ketetapan, dan keputusan DPM FMIPA
          akan tampil di sini setelah ditambahkan.
        </p>
      </div>
    </div>
  );
}

function PesanKosongFilter() {
  return (
    <div className="mx-auto max-w-[560px] rounded-[26px] bg-surface-tray p-2">
      <div className="flex flex-col items-center gap-space-base rounded-[20px] border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Tidak ada dokumen yang cocok dengan pencarianmu.
        </p>
        <p className="max-w-[42ch] text-body text-[#475569]">
          Coba gunakan kata kunci lain, pilih semua jenis, atau atur ulang
          penyaringan untuk melihat seluruh arsip dokumen.
        </p>
        <Link
          href="/produk-hukum"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-[#c7d9f5] bg-surface-card px-6 text-button text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-[#eef5ff] active:bg-tint motion-reduce:transition-none"
        >
          Atur ulang
        </Link>
      </div>
    </div>
  );
}

async function KontenProdukHukum({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  // Tunda pembacaan request dan database ke dalam Suspense agar cangkang statis tetap ter-prerender.
  await connection();
  const params = await searchParams;

  const qInput = ambilSatuParam(params.q).trim().slice(0, PANJANG_MAKS_PENCARIAN);
  const jenisValid = validasiJenisProdukHukum(ambilSatuParam(params.jenis));
  const tahunValid = validasiTahunProdukHukum(ambilSatuParam(params.tahun));
  const adaFilterAktif = Boolean(
    qInput || jenisValid || tahunValid !== undefined,
  );

  let hasil: HasilProdukHukum;
  let daftarTahun: number[];

  try {
    [hasil, daftarTahun] = await Promise.all([
      ambilProdukHukum({
        q: qInput,
        jenis: jenisValid,
        tahun: tahunValid,
      }),
      ambilTahunProdukHukum(),
    ]);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalProdukHukum />;
  }

  const dokumenSiap: DokumenSiapTampil[] = hasil.item.map((item) => ({
    id: item.id,
    judul: item.judul,
    nomor: item.nomor,
    jenis: item.jenis,
    jenisLabel: labelJenis(item.jenis),
    tahun: item.tahun,
    urlBaca: validasiUrlDokumenHukum(item.file_url),
    urlUnduh: buatUrlUnduhDokumen(item.file_url, item.judul),
  }));

  const tabelKosongSamaSekali =
    daftarTahun.length === 0 && hasil.total === 0 && !adaFilterAktif;

  return (
    <>
      <FormFilterProdukHukum
        q={qInput}
        jenis={jenisValid}
        tahun={tahunValid}
        daftarTahun={daftarTahun}
        adaFilterAktif={adaFilterAktif}
        total={hasil.total}
      />

      {tabelKosongSamaSekali ? (
        <PesanKosongTabel />
      ) : dokumenSiap.length === 0 ? (
        <PesanKosongFilter />
      ) : (
        <section aria-labelledby="judul-daftar-produk-hukum">
          <h2 id="judul-daftar-produk-hukum" className="sr-only">
            Daftar Produk Hukum
          </h2>
          <DaftarDokumenHukum dokumen={dokumenSiap} />
        </section>
      )}
    </>
  );
}

export default function ProdukHukumPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  return (
    <>
      {/* Kepala halaman Clearday terang dengan motif geometris folio dan neraca legislasi */}
      <section
        aria-labelledby="judul-produk-hukum"
        className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[112px] pb-[96px] text-on-sky md:-mt-[94px] md:pt-[136px] md:pb-[124px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.42)_0%,rgba(191,224,255,0)_72%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 360 320"
          fill="none"
          className="pointer-events-none absolute -top-12 -right-12 h-[250px] w-[280px] text-white/14 md:h-[310px] md:w-[350px]"
        >
          <rect
            x="92"
            y="42"
            width="164"
            height="210"
            rx="16"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <rect
            x="118"
            y="68"
            width="164"
            height="210"
            rx="16"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="5 7"
          />
          <path
            d="M126 106h96M126 138h78M126 170h96M126 202h60"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute bottom-4 -left-8 hidden h-[210px] w-[210px] text-white/14 md:block"
        >
          <path
            d="M120 34v164M72 198h96M54 74h132M54 74l-26 54h52L54 74ZM186 74l-26 54h52l-26-54Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="120" cy="34" r="6" stroke="currentColor" strokeWidth="1.35" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-base text-center sm:px-space-lg md:px-space-xl">
          <p className="text-[13.5px] font-medium text-on-sky-variant">
            Arsip Legislasi DPM FMIPA
          </p>

          <h1
            id="judul-produk-hukum"
            className="mt-2.5 max-w-[760px] font-heading text-display text-on-sky"
          >
            Produk Hukum
          </h1>

          <p className="mt-3.5 max-w-[580px] text-body-lg text-on-sky-variant">
            Kumpulan peraturan, undang-undang, ketetapan, dan keputusan yang
            diterbitkan DPM FMIPA.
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
        <Suspense fallback={<KerangkaProdukHukum />}>
          <KontenProdukHukum searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
