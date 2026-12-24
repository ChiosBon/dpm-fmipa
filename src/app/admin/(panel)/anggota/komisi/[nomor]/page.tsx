import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  mintaIzinUnggahFotoAnggota,
  simpanKomisiAnggota,
} from "@/app/admin/(panel)/anggota/actions";
import { FormKomisiAnggota } from "@/components/admin/form-komisi-anggota";
import { KepalaHalamanAdmin } from "@/components/admin/kepala-halaman-admin";
import { namaKomisi } from "@/content/komisi";
import { pastikanAdmin } from "@/lib/auth";
import { validasiUrlFotoAnggota } from "@/lib/berkas";
import {
  ambilAnggotaKomisiAdmin,
  type HasilAnggotaKomisiAdmin,
} from "@/lib/data/admin-anggota";
import { skemaNomorKomisi } from "@/lib/validasi/anggota";

export const metadata: Metadata = {
  title: "Ubah Komisi | Admin DPM FMIPA",
  description:
    "Atur ketua, anggota, perpindahan komisi, dan foto dalam satu halaman.",
  robots: {
    index: false,
    follow: false,
  },
};

function KerangkaFormKomisi() {
  return (
    <div role="status" aria-live="polite" className="max-w-[920px] space-y-space-xl">
      <span className="sr-only">Memuat data komisi...</span>
      <div aria-hidden="true" className="space-y-space-lg">
        <div className="h-9 w-60 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="rounded-xl bg-surface-tray/60 p-3 sm:p-4">
          <div className="mb-space-md h-6 w-40 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="h-44 rounded-lg border border-hairline bg-surface-card motion-safe:animate-pulse" />
        </div>
        <div className="rounded-xl bg-surface-tray/60 p-3 sm:p-4">
          <div className="mb-space-md h-6 w-44 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="space-y-space-md">
            <div className="h-44 rounded-lg border border-hairline bg-surface-card motion-safe:animate-pulse" />
            <div className="h-44 rounded-lg border border-hairline bg-surface-card motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PesanGagalMuatKomisi() {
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
          Data komisi tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

async function KontenUbahKomisi({
  params,
}: {
  params: Promise<{ nomor: string }>;
}) {
  await connection();
  await pastikanAdmin();

  const { nomor } = await params;
  const hasilNomor = skemaNomorKomisi.safeParse(nomor);
  if (!hasilNomor.success) {
    notFound();
  }

  const nomorKomisi = hasilNomor.data;
  const labelKomisi = namaKomisi(nomorKomisi);

  let dataKomisi: HasilAnggotaKomisiAdmin;
  try {
    dataKomisi = await ambilAnggotaKomisiAdmin(nomorKomisi);
  } catch (error) {
    unstable_rethrow(error);
    return (
      <div>
        <KepalaHalamanAdmin
          judul={`Ubah ${labelKomisi}`}
          deskripsi="Atur ketua, daftar anggota, perpindahan komisi, dan foto sekaligus."
          jejak={[
            { label: "Ringkasan", href: "/admin" },
            { label: "Anggota", href: "/admin/anggota" },
            { label: labelKomisi },
          ]}
          aksi={
            <Link
              href="/admin/anggota"
              className="inline-flex min-h-11 shrink-0 items-center self-start rounded-pill border border-hairline-strong bg-surface-card px-5 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none sm:self-auto"
            >
              Kembali ke daftar
            </Link>
          }
        />
        <div className="mt-space-xl">
          <PesanGagalMuatKomisi />
        </div>
      </div>
    );
  }

  const aksiSimpan = simpanKomisiAnggota.bind(null, nomorKomisi);

  return (
    <div>
      <KepalaHalamanAdmin
        judul={`Ubah ${labelKomisi}`}
        deskripsi="Atur ketua, daftar anggota, perpindahan komisi, dan foto sekaligus."
        jejak={[
          { label: "Ringkasan", href: "/admin" },
          { label: "Anggota", href: "/admin/anggota" },
          { label: labelKomisi },
        ]}
        aksi={
          <Link
            href="/admin/anggota"
            className="inline-flex min-h-11 shrink-0 items-center self-start rounded-pill border border-hairline-strong bg-surface-card px-5 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none sm:self-auto"
          >
            Kembali ke daftar
          </Link>
        }
      />

      <div className="mt-space-xl">
        <FormKomisiAnggota
          nomorKomisi={nomorKomisi}
          action={aksiSimpan}
          mintaIzinUnggahFoto={mintaIzinUnggahFotoAnggota}
          dataAwal={{
            ketua: dataKomisi.ketua
              ? {
                  id: dataKomisi.ketua.id,
                  nama: dataKomisi.ketua.nama,
                  fotoUrl: validasiUrlFotoAnggota(dataKomisi.ketua.foto_url),
                }
              : null,
            anggota: dataKomisi.anggota.map((item) => ({
              id: item.id,
              nama: item.nama,
              fotoUrl: validasiUrlFotoAnggota(item.foto_url),
            })),
          }}
        />
      </div>
    </div>
  );
}

export default function UbahKomisiAdminPage({
  params,
}: {
  params: Promise<{ nomor: string }>;
}) {
  return (
    <Suspense fallback={<KerangkaFormKomisi />}>
      <KontenUbahKomisi params={params} />
    </Suspense>
  );
}
