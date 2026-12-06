import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buatPengumuman } from "@/app/admin/(panel)/pengumuman/actions";
import { FormPengumuman } from "@/components/admin/form-pengumuman";
import { pastikanAdmin } from "@/lib/auth";
import { tanggalHariIniWib } from "@/lib/tanggal";

export const metadata: Metadata = {
  title: "Tambah Pengumuman | Admin DPM FMIPA",
  description: "Tambah pengumuman baru untuk situs publik DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormPengumuman() {
  return (
    <div role="status" aria-live="polite" className="max-w-[780px]">
      <span className="sr-only">Memuat formulir pengumuman...</span>
      <div aria-hidden="true" className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <div className="space-y-space-lg rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-xl">
          <div>
            <div className="mb-space-sm h-4 w-16 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div className="sm:max-w-[240px]">
            <div className="mb-space-sm h-4 w-20 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div>
            <div className="mb-space-sm h-4 w-32 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-[310px] w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div>
            <div className="mb-space-sm h-4 w-40 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function KontenTambahPengumuman() {
  await connection();
  await pastikanAdmin();

  const tanggalBawaan = tanggalHariIniWib();

  return (
    <FormPengumuman
      mode="baru"
      action={buatPengumuman}
      dataAwal={{
        judul: "",
        tanggal: tanggalBawaan,
        isi: "",
        gambarUrl: null,
      }}
    />
  );
}

export default function TambahPengumumanAdminPage() {
  return (
    <div>
      <div className="flex flex-col gap-space-sm border-b border-hairline pb-space-lg sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-headline text-on-surface">
            Tambah Pengumuman
          </h1>
          <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
            Tulis pengumuman baru yang akan langsung terbit di situs publik DPM
            FMIPA.
          </p>
        </div>

        <Link
          href="/admin/pengumuman"
          className="inline-flex min-h-11 shrink-0 items-center self-start rounded-xs text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none sm:self-auto"
        >
          Kembali ke daftar
        </Link>
      </div>

      <div className="mt-space-xl">
        <Suspense fallback={<KerangkaFormPengumuman />}>
          <KontenTambahPengumuman />
        </Suspense>
      </div>
    </div>
  );
}
