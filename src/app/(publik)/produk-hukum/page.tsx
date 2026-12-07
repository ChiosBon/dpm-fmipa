import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { JudulHalaman } from "@/components/judul-halaman";
import {
  DaftarDokumenHukum,
  type DokumenSiapTampil,
} from "@/components/produk-hukum/daftar-dokumen-hukum";
import { FormFilterProdukHukum } from "@/components/produk-hukum/form-filter-produk-hukum";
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
        <div className="mb-space-xl">
          <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
            <div className="rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg">
              <div className="grid grid-cols-1 gap-space-base sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_200px_172px_auto] lg:items-end">
                <div className="sm:col-span-2 lg:col-span-1">
                  <div className="mb-space-sm h-4 w-36 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div>
                  <div className="mb-space-sm h-4 w-12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div>
                  <div className="mb-space-sm h-4 w-14 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse sm:w-28" />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-space-base h-4 w-44 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        </div>

        <div className="space-y-space-base">
          {Array.from({ length: 4 }).map((_, indeks) => (
            <div
              key={indeks}
              className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-xl"
            >
              <div className="min-w-0 flex-1 space-y-space-sm">
                <div className="flex items-center gap-space-sm">
                  <div className="h-7 w-24 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-4 w-12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="h-6 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-4 w-2/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              </div>
              <div className="grid shrink-0 grid-cols-2 gap-space-sm md:flex">
                <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse md:w-24" />
                <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse md:w-24" />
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
          Daftar produk hukum tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongTabel() {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada produk hukum yang dipublikasikan.
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Dokumen peraturan, undang-undang, ketetapan, dan keputusan DPM FMIPA
          akan tampil di sini setelah ditambahkan.
        </p>
      </div>
    </div>
  );
}

function PesanKosongFilter() {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="flex flex-col items-center gap-space-base rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Tidak ada dokumen yang cocok dengan pencarianmu.
        </p>
        <Link
          href="/produk-hukum"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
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
      <JudulHalaman
        judulAwal="Produk"
        judulAksen="Hukum"
        pengantar="Kumpulan peraturan, undang-undang, ketetapan, dan keputusan yang diterbitkan DPM FMIPA."
      />

      <div className="mx-auto w-full max-w-container px-space-base pt-space-xl pb-space-xxxl sm:px-space-lg md:px-space-xl md:pt-space-xxl lg:pb-space-section">
        <Suspense fallback={<KerangkaProdukHukum />}>
          <KontenProdukHukum searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
