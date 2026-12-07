import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { perbaruiAnggota } from "@/app/admin/(panel)/anggota/actions";
import { FormAnggota } from "@/components/admin/form-anggota";
import { pastikanAdmin } from "@/lib/auth";
import { validasiUrlFotoAnggota } from "@/lib/berkas";
import { ambilAnggotaAdminById } from "@/lib/data/admin-anggota";
import type { Anggota } from "@/lib/tipe";
import { skemaUuid } from "@/lib/validasi/anggota";

export const metadata: Metadata = {
  title: "Ubah Anggota | Admin DPM FMIPA",
  description: "Perbarui nama, jabatan, komisi, atau foto anggota DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormUbahAnggota() {
  return (
    <div role="status" aria-live="polite" className="max-w-[780px]">
      <span className="sr-only">Memuat data anggota...</span>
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
            <div className="h-44 w-40 rounded-md bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PesanGagalMuatAnggota() {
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
          Data anggota tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

async function KontenUbahAnggota({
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

  let anggota: Anggota | null;
  try {
    anggota = await ambilAnggotaAdminById(hasilId.data);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalMuatAnggota />;
  }

  if (!anggota) {
    notFound();
  }

  const aksiPerbarui = perbaruiAnggota.bind(null, anggota.id);

  return (
    <FormAnggota
      mode="ubah"
      action={aksiPerbarui}
      dataAwal={{
        nama: anggota.nama,
        jabatan: anggota.jabatan,
        komisi: anggota.komisi !== null ? String(anggota.komisi) : "",
        fotoUrl: validasiUrlFotoAnggota(anggota.foto_url),
      }}
    />
  );
}

export default function UbahAnggotaAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div>
      <div className="flex flex-col gap-space-sm border-b border-hairline pb-space-lg sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-headline text-on-surface">
            Ubah Anggota
          </h1>
          <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
            Perbarui nama, jabatan, komisi, atau foto anggota parlemen.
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
        <Suspense fallback={<KerangkaFormUbahAnggota />}>
          <KontenUbahAnggota params={params} />
        </Suspense>
      </div>
    </div>
  );
}
