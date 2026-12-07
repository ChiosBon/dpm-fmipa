import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  mintaIzinUnggahPdf,
  perbaruiProdukHukum,
} from "@/app/admin/(panel)/produk-hukum/actions";
import { FormProdukHukum } from "@/components/admin/form-produk-hukum";
import { pastikanAdmin } from "@/lib/auth";
import { validasiUrlDokumenHukum } from "@/lib/berkas";
import { ambilProdukHukumAdminById } from "@/lib/data/admin-produk-hukum";
import type { ProdukHukum } from "@/lib/tipe";
import { skemaUuid } from "@/lib/validasi/produk-hukum";

export const metadata: Metadata = {
  title: "Ubah Produk Hukum | Admin DPM FMIPA",
  description:
    "Perbarui judul, nomor, jenis, tahun, atau berkas PDF produk hukum DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormUbahProdukHukum() {
  return (
    <div role="status" aria-live="polite" className="max-w-[780px]">
      <span className="sr-only">Memuat data produk hukum...</span>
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
          <div className="h-28 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function PesanGagalMuatProdukHukum() {
  return (
    <div
      role="alert"
      className="max-w-[560px] rounded-xl bg-surface-tray p-2"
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
          Data produk hukum tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

async function KontenUbahProdukHukum({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  await pastikanAdmin();

  const { id } = await params;
  const hasilId = skemaUuid.safeParse(id);
  if (!hasilId.success) {
    notFound();
  }

  let dokumen: ProdukHukum | null;
  try {
    dokumen = await ambilProdukHukumAdminById(hasilId.data);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalMuatProdukHukum />;
  }

  if (!dokumen) {
    notFound();
  }

  const aksiPerbarui = perbaruiProdukHukum.bind(null, dokumen.id);

  return (
    <FormProdukHukum
      mode="ubah"
      action={aksiPerbarui}
      mintaIzinUnggah={mintaIzinUnggahPdf}
      dataAwal={{
        judul: dokumen.judul,
        nomor: dokumen.nomor,
        jenis: dokumen.jenis,
        tahun: String(dokumen.tahun),
        fileUrlSaatIni: validasiUrlDokumenHukum(dokumen.file_url),
      }}
    />
  );
}

export default function UbahProdukHukumAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div>
      <div className="flex flex-col gap-space-sm border-b border-hairline pb-space-lg sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-headline text-on-surface">
            Ubah Produk Hukum
          </h1>
          <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
            Perbarui informasi dokumen atau unggah berkas PDF pengganti.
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
        <Suspense fallback={<KerangkaFormUbahProdukHukum />}>
          <KontenUbahProdukHukum params={params} />
        </Suspense>
      </div>
    </div>
  );
}
