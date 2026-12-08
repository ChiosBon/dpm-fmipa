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
const PANJANG_CUPLIKAN = 145;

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

function KerangkaEntriBuku({ fotoDiKanan }: { fotoDiKanan: boolean }) {
  return (
    <div className="flex flex-col gap-space-base p-3 sm:grid sm:grid-cols-12 sm:items-center sm:gap-5 sm:p-4">
      <div
        className={`sm:col-span-5 ${fotoDiKanan ? "sm:order-2" : "sm:order-1"}`}
      >
        <div className="aspect-[16/10] w-full rounded-[10px] bg-surface-tray motion-safe:animate-pulse sm:aspect-[4/3]" />
      </div>
      <div
        className={`flex flex-col gap-space-sm sm:col-span-7 ${
          fotoDiKanan ? "sm:order-1" : "sm:order-2"
        }`}
      >
        <div className="h-3.5 w-28 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="h-5 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="h-4 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="h-4 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

function KerangkaInformasiTerbaru() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat informasi terbaru...</span>

      <div
        aria-hidden="true"
        className="rounded-[20px] bg-[linear-gradient(135deg,#0d3590_0%,#1257e3_48%,#0a2c7a_100%)] p-[7px] sm:rounded-[24px] sm:p-[9px] lg:rounded-[26px] lg:p-[11px]"
      >
        <div className="rounded-[14px] border border-[#cbd7ea] bg-[#e6edf8] p-[3px] lg:rounded-[16px] lg:px-[5px] lg:py-[3px]">
          <div className="relative overflow-hidden rounded-[11px] bg-surface-card lg:rounded-[13px]">
            <div className="divide-y divide-hairline p-4 sm:p-6 lg:hidden">
              <KerangkaEntriBuku fotoDiKanan={true} />
              <KerangkaEntriBuku fotoDiKanan={false} />
            </div>

            <div className="hidden lg:grid lg:grid-cols-2">
              <div className="flex flex-col gap-space-lg border-r border-hairline px-10 py-7 xl:px-12">
                <div className="h-5 w-full border-b border-hairline pb-3" />
                <KerangkaEntriBuku fotoDiKanan={true} />
                <KerangkaEntriBuku fotoDiKanan={false} />
              </div>
              <div className="flex flex-col gap-space-lg px-10 py-7 xl:px-12">
                <div className="h-5 w-full border-b border-hairline pb-3" />
                <KerangkaEntriBuku fotoDiKanan={false} />
                <KerangkaEntriBuku fotoDiKanan={true} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-space-xl flex justify-center md:mt-space-xxl"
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
