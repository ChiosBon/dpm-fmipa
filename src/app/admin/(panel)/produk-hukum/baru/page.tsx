import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  buatProdukHukum,
  mintaIzinUnggahPdf,
} from "@/app/admin/(panel)/produk-hukum/actions";
import { FormProdukHukum } from "@/components/admin/form-produk-hukum";
import { pastikanAdmin } from "@/lib/auth";
import { tanggalHariIniWib } from "@/lib/tanggal";

export const metadata: Metadata = {
  title: "Tambah Produk Hukum | Admin DPM FMIPA",
  description: "Tambahkan dokumen PDF produk hukum baru DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormTambahProdukHukum() {
  return (
    <div role="status" aria-live="polite" className="max-w-[780px]">
      <span className="sr-only">Memuat form tambah produk hukum...</span>
      <div aria-hidden="true" className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <div className="space-y-space-lg rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-xl">
          <div>
            <div className="mb-space-sm h-4 w-16 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div>
            <div className="mb-space-sm h-4 w-20 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2">
            <div>
              <div className="mb-space-sm h-4 w-16 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
            </div>
            <div>
              <div className="mb-space-sm h-4 w-16 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
            </div>
          </div>
          <div>
            <div className="mb-space-sm h-4 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function KontenTambahProdukHukum() {
  await connection();
  await pastikanAdmin();

  const tahunBerjalan = tanggalHariIniWib().slice(0, 4);

  return (
    <FormProdukHukum
      mode="baru"
      action={buatProdukHukum}
      mintaIzinUnggah={mintaIzinUnggahPdf}
      dataAwal={{
        judul: "",
        nomor: "",
        jenis: "",
        tahun: tahunBerjalan,
        fileUrlSaatIni: null,
      }}
    />
  );
}

export default function TambahProdukHukumAdminPage() {
  return (
    <div>
      <div className="flex flex-col gap-space-sm border-b border-hairline pb-space-lg sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-headline text-on-surface">
            Tambah Produk Hukum
          </h1>
          <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
            Isi informasi dokumen dan unggah berkas PDF produk hukum untuk
            ditampilkan di situs publik.
          </p>
        </div>

        <Link
          href="/admin/produk-hukum"
          className="inline-flex min-h-11 shrink-0 items-center self-start rounded-xs text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none sm:self-auto"
        >
          Kembali ke daftar
        </Link>
      </div>

      <div className="mt-space-xl">
        <Suspense fallback={<KerangkaFormTambahProdukHukum />}>
          <KontenTambahProdukHukum />
        </Suspense>
      </div>
    </div>
  );
}
