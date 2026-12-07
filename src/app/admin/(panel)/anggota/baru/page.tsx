import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buatAnggota } from "@/app/admin/(panel)/anggota/actions";
import { FormAnggota } from "@/components/admin/form-anggota";
import { pastikanAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Tambah Anggota | Admin DPM FMIPA",
  description: "Tambahkan anggota pimpinan atau komisi DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormTambahAnggota() {
  return (
    <div role="status" aria-live="polite" className="max-w-[780px]">
      <span className="sr-only">Memuat form tambah anggota...</span>
      <div aria-hidden="true" className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <div className="space-y-space-lg rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-xl">
          <div>
            <div className="mb-space-sm h-4 w-16 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2">
            <div>
              <div className="mb-space-sm h-4 w-20 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
            </div>
            <div>
              <div className="mb-space-sm h-4 w-20 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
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

async function KontenTambahAnggota() {
  await connection();
  await pastikanAdmin();

  return (
    <FormAnggota
      mode="baru"
      action={buatAnggota}
      dataAwal={{
        nama: "",
        jabatan: "",
        komisi: "",
        fotoUrl: null,
      }}
    />
  );
}

export default function TambahAnggotaAdminPage() {
  return (
    <div>
      <div className="flex flex-col gap-space-sm border-b border-hairline pb-space-lg sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-headline text-on-surface">
            Tambah Anggota
          </h1>
          <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
            Isi nama, jabatan, komisi bila relevan, dan unggah foto anggota
            parlemen.
          </p>
        </div>

        <Link
          href="/admin/anggota"
          className="inline-flex min-h-11 shrink-0 items-center self-start rounded-xs text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none sm:self-auto"
        >
          Kembali ke daftar
        </Link>
      </div>

      <div className="mt-space-xl">
        <Suspense fallback={<KerangkaFormTambahAnggota />}>
          <KontenTambahAnggota />
        </Suspense>
      </div>
    </div>
  );
}
