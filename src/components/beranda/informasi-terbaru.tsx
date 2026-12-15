import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { validasiUrlGambarPengumuman } from "@/lib/berkas";
import { ambilPengumumanTerbaru } from "@/lib/data/pengumuman";
import { formatTanggal } from "@/lib/tanggal";
import { buatCuplikan } from "@/lib/teks";
import type { Pengumuman } from "@/lib/tipe";
import {
  BukuInformasiTerbaru,
  type ItemBukuInformasi,
} from "./buku-informasi-terbaru";
import { UngkapGulir } from "./ungkap-gulir";

const JUMLAH_PENGUMUMAN = 4;
const PANJANG_CUPLIKAN = 185;

function pecahBagianTanggal(tanggalIso: string, tanggalTeks: string) {
  const bagian = tanggalTeks.trim().split(/\s+/);
  if (bagian.length >= 3) {
    return {
      hariTeks: bagian[0].padStart(2, "0"),
      bulanTahunTeks: `${bagian[1].slice(0, 3)} ${bagian[2]}`,
    };
  }

  return {
    hariTeks: bagian[0] || tanggalIso,
    bulanTahunTeks: bagian.slice(1).join(" "),
  };
}

function KerangkaEntriUtama() {
  return (
    <div className="flex flex-col gap-3.5 p-2.5 sm:p-3">
      <div className="aspect-[16/9] w-full rounded-[6px] bg-surface-tray motion-safe:animate-pulse" />
      <div className="h-3.5 w-36 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
      <div className="h-6 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
      <div className="h-4 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
      <div className="h-4 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
    </div>
  );
}

function KerangkaEntriRingkas() {
  return (
    <div className="flex flex-col gap-3 p-2.5 sm:p-3 lg:grid lg:grid-cols-12 lg:items-center lg:gap-4">
      <div className="lg:col-span-4">
        <div className="aspect-[16/10] w-full rounded-[5px] bg-surface-tray motion-safe:animate-pulse sm:aspect-[4/3]" />
      </div>
      <div className="flex flex-col gap-2 lg:col-span-8">
        <div className="h-3 w-24 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="h-5 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="h-3.5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

function KerangkaInformasiTerbaru() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat informasi terbaru...</span>

      <div aria-hidden="true" className="pb-6">
        <div className="buku-sampul-kain rounded-[10px] pt-[10px] pr-[10px] pb-[15px] pl-[16px] sm:rounded-[12px] sm:pt-[11px] sm:pr-[12px] sm:pb-[16px] sm:pl-[20px] lg:px-[14px] lg:pt-[12px] lg:pb-[18px]">
          <div className="flex rounded-[4px] bg-[#dde6f5]">
            <div className="buku-tepi-kertas-vertikal hidden w-[11px] shrink-0 rounded-l-[4px] lg:block" />

            <div className="min-w-0 flex-1 overflow-hidden bg-surface-card">
              <div className="p-4 sm:p-6 lg:hidden">
                <div className="mb-4 h-5 w-full border-b-2 border-double border-[#d6e0f0]" />
                <KerangkaEntriUtama />
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#e2eaf5] pt-4 sm:grid-cols-2">
                  <KerangkaEntriRingkas />
                  <KerangkaEntriRingkas />
                </div>
              </div>

              <div className="hidden lg:grid lg:grid-cols-2">
                <div className="buku-halaman-kiri flex flex-col px-9 pt-7 pb-6 xl:px-11">
                  <div className="mb-5 h-5 w-full border-b-2 border-double border-[#d5e0f0]" />
                  <KerangkaEntriUtama />
                </div>
                <div className="buku-halaman-kanan flex flex-col px-9 pt-7 pb-6 xl:px-11">
                  <div className="mb-4 h-5 w-full border-b-2 border-double border-[#d5e0f0]" />
                  <div className="divide-y divide-[#e4ecf7]">
                    <KerangkaEntriRingkas />
                    <KerangkaEntriRingkas />
                    <KerangkaEntriRingkas />
                  </div>
                </div>
              </div>
            </div>

            <div className="buku-tepi-kertas-vertikal w-[8px] shrink-0 rounded-r-[4px] sm:w-[9px] lg:w-[11px]" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-space-lg flex justify-center md:mt-space-xl"
      >
        <div className="h-12 w-56 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

function PesanGagalInformasi() {
  return (
    <div
      role="alert"
      className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2"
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
          Informasi terbaru tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi.
        </p>
      </div>
    </div>
  );
}

function PesanKosongInformasi() {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
      <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
        <p className="font-heading text-title-sm text-on-surface">
          Belum ada pengumuman terbaru
        </p>
        <p className="mt-space-sm text-body text-on-surface-variant">
          Berita dan informasi resmi DPM FMIPA akan ditampilkan di sini setelah
          dipublikasikan.
        </p>
      </div>
    </div>
  );
}

async function DaftarInformasiTerbaru() {
  // Tunda pembacaan database ke waktu permintaan agar cangkang statis tetap ter-prerender.
  await connection();

  let daftar: Pengumuman[];
  try {
    daftar = await ambilPengumumanTerbaru(JUMLAH_PENGUMUMAN);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalInformasi />;
  }

  if (daftar.length === 0) {
    return <PesanKosongInformasi />;
  }

  const daftarBuku: ItemBukuInformasi[] = daftar.map((item, indeks) => {
    const tanggal = formatTanggal(item.tanggal);
    const { hariTeks, bulanTahunTeks } = pecahBagianTanggal(
      item.tanggal,
      tanggal.teks,
    );

    return {
      id: item.id,
      nomor: String(indeks + 1).padStart(2, "0"),
      slug: item.slug,
      judul: item.judul,
      cuplikan: buatCuplikan(item.isi, PANJANG_CUPLIKAN),
      gambarUrl: validasiUrlGambarPengumuman(item.gambar_url),
      tanggalTeks: tanggal.teks,
      tanggalIso: tanggal.dateTime,
      hariTeks,
      bulanTahunTeks,
    };
  });

  return <BukuInformasiTerbaru daftar={daftarBuku} />;
}

export function InformasiTerbaru() {
  return (
    <section
      aria-labelledby="judul-informasi-terbaru"
      className="mx-auto w-full max-w-container px-space-base sm:px-space-lg md:px-space-xl"
    >
      <div className="py-space-xxxl md:py-[80px] lg:py-space-section">
        <UngkapGulir>
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-space-base text-center">
            <h2
              id="judul-informasi-terbaru"
              className="font-heading text-headline text-on-surface"
            >
              Informasi{" "}
              <span className="whitespace-nowrap text-primary">Terbaru</span>
            </h2>
            <p className="max-w-[560px] text-body-lg text-on-surface-variant">
              Berita dan pengumuman terkini dari kegiatan serta sidang DPM FMIPA.
            </p>
          </div>
        </UngkapGulir>

        <UngkapGulir delayMs={100} className="mt-space-xl md:mt-space-xxl">
          <Suspense fallback={<KerangkaInformasiTerbaru />}>
            <DaftarInformasiTerbaru />
          </Suspense>
        </UngkapGulir>
      </div>
    </section>
  );
}
