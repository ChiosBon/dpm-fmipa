import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { perbaruiPengumuman } from "@/app/admin/(panel)/pengumuman/actions";
import { FormPengumuman } from "@/components/admin/form-pengumuman";
import { pastikanAdmin } from "@/lib/auth";
import { validasiUrlGambarPengumuman } from "@/lib/berkas";
import { ambilPengumumanAdminById } from "@/lib/data/admin-pengumuman";
import type { Pengumuman } from "@/lib/tipe";
import { skemaUuid } from "@/lib/validasi/pengumuman";

export const metadata: Metadata = {
  title: "Ubah Pengumuman | Admin DPM FMIPA",
  description: "Perbarui isi, tanggal, atau gambar pengumuman DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormUbah() {
  return (
    <div role="status" aria-live="polite" className="max-w-[780px]">
      <span className="sr-only">Memuat data pengumuman...</span>
      <div aria-hidden="true" className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <div className="space-y-space-lg rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-xl">
          <div className="h-20 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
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
        </div>
      </div>
    </div>
  );
}

function PesanGagalMuatDetail() {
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
          Data pengumuman tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

async function KontenUbahPengumuman({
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

  let pengumuman: Pengumuman | null;
  try {
    pengumuman = await ambilPengumumanAdminById(hasilId.data);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalMuatDetail />;
  }

  if (!pengumuman) {
    notFound();
  }

  const aksiPerbarui = perbaruiPengumuman.bind(null, pengumuman.id);

  return (
    <FormPengumuman
      mode="ubah"
      action={aksiPerbarui}
      dataAwal={{
        judul: pengumuman.judul,
        tanggal: pengumuman.tanggal,
        isi: pengumuman.isi,
        gambarUrl: validasiUrlGambarPengumuman(pengumuman.gambar_url),
        slug: pengumuman.slug,
      }}
    />
  );
}

export default function UbahPengumumanAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div>
      <div className="flex flex-col gap-space-sm border-b border-hairline pb-space-lg sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-headline text-on-surface">
            Ubah Pengumuman
          </h1>
          <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
            Perbarui judul, tanggal, isi, atau gambar utama pengumuman.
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
        <Suspense fallback={<KerangkaFormUbah />}>
          <KontenUbahPengumuman params={params} />
        </Suspense>
      </div>
    </div>
  );
}
