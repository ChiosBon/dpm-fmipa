import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buatPengumuman } from "@/app/admin/(panel)/pengumuman/actions";
import { FormPengumuman } from "@/components/admin/form-pengumuman";
import { KepalaHalamanAdmin } from "@/components/admin/kepala-halaman-admin";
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
      <KepalaHalamanAdmin
        judul="Tambah Pengumuman"
        deskripsi="Tulis pengumuman baru yang akan langsung terbit di situs publik DPM FMIPA."
        jejak={[
          { label: "Ringkasan", href: "/admin" },
          { label: "Pengumuman", href: "/admin/pengumuman" },
          { label: "Tambah" },
        ]}
        aksi={
          <Link
            href="/admin/pengumuman"
            className="inline-flex min-h-11 shrink-0 items-center self-start rounded-pill border border-hairline-strong bg-surface-card px-5 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none sm:self-auto"
          >
            Kembali ke daftar
          </Link>
        }
      />

      <div className="mt-space-xl">
        <Suspense fallback={<KerangkaFormPengumuman />}>
          <KontenTambahPengumuman />
        </Suspense>
      </div>
    </div>
  );
}
