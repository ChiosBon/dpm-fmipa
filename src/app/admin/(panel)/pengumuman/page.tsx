import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DaftarPengumumanAdmin } from "@/components/admin/daftar-pengumuman-admin";
import { FormCariPengumumanAdmin } from "@/components/admin/form-cari-pengumuman-admin";
import { KepalaHalamanAdmin } from "@/components/admin/kepala-halaman-admin";
import { NavigasiHalaman } from "@/components/navigasi-halaman";
import { pastikanAdmin } from "@/lib/auth";
import {
  ambilDaftarPengumumanAdmin,
  PER_HALAMAN_ADMIN_PENGUMUMAN,
  type HasilDaftarPengumumanAdmin,
} from "@/lib/data/admin-pengumuman";
import { bersihkanKataKunci, PANJANG_MAKS_PENCARIAN } from "@/lib/pencarian";

export const metadata: Metadata = {
  title: "Pengumuman | Admin DPM FMIPA",
  description: "Daftar pengumuman yang ditampilkan di website DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

type SearchParamsObj = Record<string, string | string[] | undefined>;

function ambilSatuParam(nilai: string | string[] | undefined): string {
  if (Array.isArray(nilai)) {
    return nilai[0] ?? "";
  }
  return nilai ?? "";
}

function parseNomorHalaman(nilai: string | string[] | undefined): number {
  const teks = ambilSatuParam(nilai).trim();
  if (!/^[1-9]\d*$/.test(teks)) {
    return 1;
  }

  const angka = Number.parseInt(teks, 10);
  return Number.isSafeInteger(angka) && angka >= 1 ? angka : 1;
}

function KerangkaDaftarPengumumanAdmin() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat daftar pengumuman...</span>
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

        <div className="mt-space-base h-4 w-48 rounded-xs bg-surface-tray motion-safe:animate-pulse" />

        <div className="mt-space-base space-y-space-md">
          {Array.from({ length: 5 }).map((_, indeks) => (
            <div
              key={indeks}
              className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-xl"
            >
              <div className="min-w-0 flex-1 space-y-space-sm">
                <div className="flex items-center gap-space-sm">
                  <div className="h-4 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                  <div className="h-6 w-24 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
                </div>
                <div className="h-6 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-5 w-2/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              </div>
              <div className="h-11 w-32 shrink-0 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PesanGagalPengumumanAdmin() {
  return (
    <div
      role="alert"
      className="mt-space-lg mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2"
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
          Daftar pengumuman tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongPengumumanAdmin() {
  return (
    <div className="mt-space-lg mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada pengumuman.
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Pengumuman yang terbit di situs publik akan tampil di daftar ini.
        </p>
      </div>
    </div>
  );
}

function PesanPencarianKosongAdmin() {
  return (
    <div className="mt-space-lg mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="flex flex-col items-center gap-space-base rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <div>
          <p className="font-heading text-title-sm text-on-surface">
            Tidak ada pengumuman yang cocok dengan pencarian.
          </p>
          <p className="mt-space-sm text-body text-on-surface-variant">
            Coba kata kunci lain atau tampilkan kembali seluruh pengumuman.
          </p>
        </div>
        <Link
          href="/admin/pengumuman"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
        >
          Atur ulang
        </Link>
      </div>
    </div>
  );
}

type PesanStatusAdmin = "dibuat" | "diperbarui" | "dihapus" | "tidak-ditemukan";
type PeringatanStatusAdmin = "berkas-lama" | "berkas-hapus";

function parsePesanStatus(mentah: string): PesanStatusAdmin | null {
  switch (mentah) {
    case "dibuat":
    case "diperbarui":
    case "dihapus":
    case "tidak-ditemukan":
      return mentah;
    default:
      return null;
  }
}

function parsePeringatanStatus(
  pesan: PesanStatusAdmin | null,
  mentah: string,
): PeringatanStatusAdmin | null {
  if (pesan === "diperbarui" && mentah === "berkas-lama") {
    return "berkas-lama";
  }
  if (pesan === "dihapus" && mentah === "berkas-hapus") {
    return "berkas-hapus";
  }
  return null;
}

function PesanStatusPengumumanAdmin({
  pesan,
  peringatan,
}: {
  pesan: PesanStatusAdmin;
  peringatan: PeringatanStatusAdmin | null;
}) {
  const teksUtama =
    pesan === "dibuat"
      ? "Pengumuman berhasil dibuat."
      : pesan === "diperbarui"
        ? "Pengumuman berhasil diperbarui."
        : pesan === "dihapus"
          ? "Pengumuman berhasil dihapus."
          : "Pengumuman tidak ditemukan. Mungkin sudah dihapus.";

  const teksPeringatan =
    peringatan === "berkas-lama"
      ? "Catatan: berkas gambar lama belum sempat terhapus dari penyimpanan."
      : peringatan === "berkas-hapus"
        ? "Pengumuman terhapus, tetapi gambarnya mungkin masih tersisa di penyimpanan. Periksa bucket gambar-pengumuman bila perlu."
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

async function KontenPengumumanAdmin({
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

  const qInput = ambilSatuParam(params.q)
    .trim()
    .slice(0, PANJANG_MAKS_PENCARIAN);
  const qBersih = bersihkanKataKunci(qInput);
  const adaPencarian = Boolean(qInput);
  const halamanDiminta = parseNomorHalaman(params.halaman);

  let hasil: HasilDaftarPengumumanAdmin;
  try {
    hasil = await ambilDaftarPengumumanAdmin({
      q: qInput,
      halaman: halamanDiminta,
    });
  } catch (error) {
    unstable_rethrow(error);
    return (
      <>
        {pesanStatus ? (
          <PesanStatusPengumumanAdmin
            pesan={pesanStatus}
            peringatan={peringatanStatus}
          />
        ) : null}
        <FormCariPengumumanAdmin q={qInput} adaPencarian={adaPencarian} />
        <PesanGagalPengumumanAdmin />
      </>
    );
  }

  const totalHalaman = Math.ceil(hasil.total / PER_HALAMAN_ADMIN_PENGUMUMAN);
  const teksStatus =
    totalHalaman > 1
      ? `Menampilkan halaman ${hasil.halaman} dari ${totalHalaman} (${hasil.total} pengumuman).`
      : `Menampilkan ${hasil.total} pengumuman.`;

  return (
    <>
      {pesanStatus ? (
        <PesanStatusPengumumanAdmin
          pesan={pesanStatus}
          peringatan={peringatanStatus}
        />
      ) : null}

      <FormCariPengumumanAdmin q={qInput} adaPencarian={adaPencarian} />

      <p
        role="status"
        aria-live="polite"
        className="mt-space-base font-sans text-label tabular-nums lining-nums text-on-surface-variant"
      >
        {teksStatus}
      </p>

      {hasil.item.length === 0 ? (
        adaPencarian ? (
          <PesanPencarianKosongAdmin />
        ) : (
          <PesanKosongPengumumanAdmin />
        )
      ) : (
        <section
          aria-labelledby="judul-daftar-pengumuman-admin"
          className="mt-space-base"
        >
          <h2 id="judul-daftar-pengumuman-admin" className="sr-only">
            Daftar pengumuman
          </h2>

          <DaftarPengumumanAdmin item={hasil.item} />

          <NavigasiHalaman
            halamanSaatIni={hasil.halaman}
            totalHalaman={totalHalaman}
            dasarPath="/admin/pengumuman"
            paramTambahan={qBersih ? { q: qBersih } : undefined}
          />
        </section>
      )}
    </>
  );
}

export default function AdminPengumumanPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsObj>;
}) {
  return (
    <div>
      <KepalaHalamanAdmin
        judul="Pengumuman"
        deskripsi="Daftar pengumuman yang terbit di situs publik DPM FMIPA."
        jejak={[
          { label: "Ringkasan", href: "/admin" },
          { label: "Pengumuman" },
        ]}
        aksi={
          <Link
            href="/admin/pengumuman/baru"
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
            <span>Tambah pengumuman</span>
          </Link>
        }
      />

      <div className="mt-space-xl">
        <Suspense fallback={<KerangkaDaftarPengumumanAdmin />}>
          <KontenPengumumanAdmin searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
