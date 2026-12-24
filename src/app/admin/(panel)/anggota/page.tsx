import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { hapusAnggota } from "@/app/admin/(panel)/anggota/actions";
import {
  DaftarAnggotaAdmin,
  type ItemAnggotaAdmin,
} from "@/components/admin/daftar-anggota-admin";
import { FormCariAnggotaAdmin } from "@/components/admin/form-cari-anggota-admin";
import { KepalaHalamanAdmin } from "@/components/admin/kepala-halaman-admin";
import { namaKomisi } from "@/content/komisi";
import { pastikanAdmin } from "@/lib/auth";
import { validasiUrlFotoAnggota } from "@/lib/berkas";
import {
  ambilDaftarAnggotaAdmin,
  BATAS_DAFTAR_ANGGOTA_ADMIN,
  type HasilDaftarAnggotaAdmin,
} from "@/lib/data/admin-anggota";
import { PANJANG_MAKS_PENCARIAN } from "@/lib/pencarian";
import type { NomorKomisi } from "@/lib/tipe";
import { skemaNomorKomisi } from "@/lib/validasi/anggota";

export const metadata: Metadata = {
  title: "Anggota | Admin DPM FMIPA",
  description: "Daftar anggota parlemen dan pengelolaan komisi DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

type SearchParamsObj = Record<string, string | string[] | undefined>;

type PesanStatusAdmin =
  | "dibuat"
  | "diperbarui"
  | "dihapus"
  | "tidak-ditemukan"
  | "dipindah"
  | "komisi-diperbarui";
type PeringatanStatusAdmin = "berkas-lama" | "berkas-hapus";

function ambilSatuParam(nilai: string | string[] | undefined): string {
  if (Array.isArray(nilai)) {
    return nilai[0] ?? "";
  }
  return nilai ?? "";
}

function parsePesanStatus(mentah: string): PesanStatusAdmin | null {
  switch (mentah) {
    case "dibuat":
    case "diperbarui":
    case "dihapus":
    case "tidak-ditemukan":
    case "dipindah":
    case "komisi-diperbarui":
      return mentah;
    default:
      return null;
  }
}

function parsePeringatanStatus(
  pesan: PesanStatusAdmin | null,
  mentah: string,
): PeringatanStatusAdmin | null {
  if (
    (pesan === "diperbarui" || pesan === "komisi-diperbarui") &&
    mentah === "berkas-lama"
  ) {
    return "berkas-lama";
  }
  if (pesan === "dihapus" && mentah === "berkas-hapus") {
    return "berkas-hapus";
  }
  return null;
}

function KerangkaDaftarAnggotaAdmin() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat daftar anggota...</span>
      <div aria-hidden="true">
        <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
          <div className="rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg">
            <div className="grid grid-cols-1 gap-space-base sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div>
                <div className="mb-space-sm h-4 w-24 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-12 w-full rounded-md bg-surface-tray motion-safe:animate-pulse" />
              </div>
              <div className="h-12 w-full rounded-pill bg-surface-tray motion-safe:animate-pulse sm:w-24" />
            </div>
          </div>
        </div>

        <div className="mt-space-base h-4 w-44 rounded-xs bg-surface-tray motion-safe:animate-pulse" />

        <div className="mt-space-xl space-y-space-md">
          <div className="h-6 w-32 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          {Array.from({ length: 4 }).map((_, indeks) => (
            <div
              key={indeks}
              className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-start gap-space-md">
                <div className="aspect-[4/5] w-12 shrink-0 rounded-md bg-surface-tray motion-safe:animate-pulse sm:w-14" />
                <div className="space-y-space-sm">
                  <div className="h-5 w-48 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-4 w-32 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                </div>
              </div>
              <div className="flex items-center gap-space-sm">
                <div className="h-11 w-20 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-11 w-20 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PesanGagalAnggotaAdmin() {
  return (
    <div
      role="alert"
      className="mx-auto mt-space-lg max-w-[560px] rounded-xl bg-surface-tray p-2"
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
          Daftar anggota tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongAnggotaAdmin() {
  return (
    <div className="mx-auto mt-space-lg max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada anggota.
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Data pimpinan dan anggota komisi yang ditambahkan akan tampil di
          daftar ini.
        </p>
      </div>
    </div>
  );
}

function PesanPencarianKosongAnggota() {
  return (
    <div className="mx-auto mt-space-lg max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="flex flex-col items-center gap-space-base rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <div>
          <p className="font-heading text-title-sm text-on-surface">
            Tidak ada anggota yang cocok dengan pencarian.
          </p>
          <p className="mt-space-sm text-body text-on-surface-variant">
            Coba kata kunci lain atau tampilkan kembali seluruh daftar anggota.
          </p>
        </div>
        <Link
          href="/admin/anggota"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
        >
          Atur ulang
        </Link>
      </div>
    </div>
  );
}

function PesanStatusAnggotaAdmin({
  pesan,
  peringatan,
  komisi,
}: {
  pesan: PesanStatusAdmin;
  peringatan: PeringatanStatusAdmin | null;
  komisi: NomorKomisi | null;
}) {
  const teksUtama =
    pesan === "dibuat"
      ? "Anggota berhasil ditambahkan."
      : pesan === "diperbarui"
        ? "Data anggota berhasil diperbarui."
        : pesan === "dihapus"
          ? "Anggota berhasil dihapus."
          : pesan === "dipindah"
            ? "Urutan anggota berhasil diperbarui."
            : pesan === "komisi-diperbarui"
              ? komisi
                ? `Susunan ${namaKomisi(komisi)} berhasil diperbarui.`
                : "Susunan komisi berhasil diperbarui."
              : "Anggota tidak ditemukan. Mungkin sudah dihapus.";

  const teksPeringatan =
    peringatan === "berkas-lama"
      ? "Catatan: berkas foto lama belum sempat terhapus dari penyimpanan."
      : peringatan === "berkas-hapus"
        ? "Anggota terhapus, tetapi fotonya mungkin masih tersisa di penyimpanan. Periksa bucket foto-anggota bila perlu."
        : null;

  const kelasKotak =
    pesan === "tidak-ditemukan"
      ? "mb-space-lg rounded-md border border-hairline-strong bg-surface-tray px-space-base py-space-md text-label text-on-surface"
      : "mb-space-lg rounded-md border border-success/25 bg-success-container px-space-base py-space-md text-label text-success";

  const kelasPeringatan =
    pesan === "tidak-ditemukan"
      ? "mt-space-xs text-caption text-on-surface-variant"
      : "mt-space-xs text-caption text-success";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-2.5 ${kelasKotak}`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      >
        {pesan === "tidak-ditemukan" ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.25l2.25 2.25 4.75-4.75" />
          </>
        )}
      </svg>
      <div>
        <p>{teksUtama}</p>
        {teksPeringatan ? (
          <p className={kelasPeringatan}>{teksPeringatan}</p>
        ) : null}
      </div>
    </div>
  );
}

async function KontenAnggotaAdmin({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  // Baca sesi, searchParams, dan data di dalam Suspense agar tidak pernah ter-cache publik.
  await connection();
  await pastikanAdmin();

  const params = await searchParams;
  const pesanStatus = parsePesanStatus(ambilSatuParam(params.pesan).trim());
  const peringatanStatus = parsePeringatanStatus(
    pesanStatus,
    ambilSatuParam(params.peringatan).trim(),
  );
  const hasilKomisi = skemaNomorKomisi.safeParse(
    ambilSatuParam(params.komisi).trim(),
  );
  const komisiStatus = hasilKomisi.success ? hasilKomisi.data : null;

  const qInput = ambilSatuParam(params.q)
    .trim()
    .slice(0, PANJANG_MAKS_PENCARIAN);
  const adaPencarian = Boolean(qInput);

  let hasil: HasilDaftarAnggotaAdmin;
  try {
    hasil = await ambilDaftarAnggotaAdmin({ q: qInput });
  } catch (error) {
    unstable_rethrow(error);
    return (
      <>
        {pesanStatus ? (
          <PesanStatusAnggotaAdmin
            pesan={pesanStatus}
            peringatan={peringatanStatus}
            komisi={komisiStatus}
          />
        ) : null}
        <FormCariAnggotaAdmin q={qInput} adaPencarian={adaPencarian} />
        <PesanGagalAnggotaAdmin />
      </>
    );
  }

  const teksStatus = hasil.terpotong
    ? `Menampilkan ${hasil.item.length} dari ${hasil.total} anggota. Daftar dibatasi ${BATAS_DAFTAR_ANGGOTA_ADMIN} baris; gunakan pencarian untuk menemukan anggota lain.`
    : `Menampilkan ${hasil.total} anggota.`;

  const itemTerikat: ItemAnggotaAdmin[] = hasil.item.map((anggota) => {
    const anggotaAman = {
      ...anggota,
      foto_url: validasiUrlFotoAnggota(anggota.foto_url),
    };

    const entri: ItemAnggotaAdmin = {
      anggota: anggotaAman,
      aksiHapus: hapusAnggota.bind(null, anggota.id),
    };

    return entri;
  });

  return (
    <>
      {pesanStatus ? (
        <PesanStatusAnggotaAdmin
          pesan={pesanStatus}
          peringatan={peringatanStatus}
          komisi={komisiStatus}
        />
      ) : null}

      <FormCariAnggotaAdmin q={qInput} adaPencarian={adaPencarian} />

      <p
        role="status"
        aria-live="polite"
        className="mt-space-base font-sans text-label tabular-nums lining-nums text-on-surface-variant"
      >
        {teksStatus}
      </p>

      {itemTerikat.length === 0 ? (
        adaPencarian ? (
          <PesanPencarianKosongAnggota />
        ) : (
          <PesanKosongAnggotaAdmin />
        )
      ) : (
        <div className="mt-space-lg">
          <DaftarAnggotaAdmin
            item={itemTerikat}
            modePencarian={adaPencarian}
          />
        </div>
      )}
    </>
  );
}

export default function AdminAnggotaPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  return (
    <div>
      <KepalaHalamanAdmin
        judul="Anggota"
        deskripsi="Atur susunan pimpinan, komisi, dan foto anggota parlemen DPM FMIPA."
        jejak={[
          { label: "Ringkasan", href: "/admin" },
          { label: "Anggota" },
        ]}
        aksi={
          <Link
            href="/admin/anggota/baru"
            className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none sm:w-auto"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M8 3.25v9.5M3.25 8h9.5" />
            </svg>
            <span>Tambah anggota</span>
          </Link>
        }
      />

      <div className="mt-space-xl">
        <Suspense fallback={<KerangkaDaftarAnggotaAdmin />}>
          <KontenAnggotaAdmin searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
