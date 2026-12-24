import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { VisualPengumuman } from "@/components/pengumuman/visual-pengumuman";
import { TombolMuatUlang } from "@/components/tombol-muat-ulang";
import { validasiUrlGambarPengumuman } from "@/lib/berkas";
import { ambilPengumumanBySlug } from "@/lib/data/pengumuman";
import { bersihkanHtml } from "@/lib/html-aman";
import { formatTanggal } from "@/lib/tanggal";
import { buatCuplikan } from "@/lib/teks";
import type { Pengumuman } from "@/lib/tipe";

const POLA_SLUG_VALID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PANJANG_MAKS_SLUG = 160;

function validasiSlug(mentah: string): string | null {
  const bersih = mentah.trim();
  if (
    !bersih ||
    bersih.length > PANJANG_MAKS_SLUG ||
    !POLA_SLUG_VALID.test(bersih)
  ) {
    return null;
  }
  return bersih;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug: slugMentah } = await params;
  const slugValid = validasiSlug(slugMentah);

  if (!slugValid) {
    return {
      title: "Pengumuman Tidak Ditemukan | DPM FMIPA",
      description: "Pengumuman yang dicari tidak tersedia.",
      robots: { index: false, follow: false },
    };
  }

  let pengumuman: Pengumuman | null;
  try {
    pengumuman = await ambilPengumumanBySlug(slugValid);
  } catch (error) {
    unstable_rethrow(error);
    return {
      title: "Pengumuman | DPM FMIPA",
      description:
        "Berita dan informasi resmi Dewan Perwakilan Mahasiswa FMIPA.",
    };
  }

  if (!pengumuman) {
    return {
      title: "Pengumuman Tidak Ditemukan | DPM FMIPA",
      description: "Pengumuman yang dicari tidak tersedia.",
      robots: { index: false, follow: false },
    };
  }

  const deskripsi =
    buatCuplikan(pengumuman.isi, 160) ||
    "Pengumuman resmi Dewan Perwakilan Mahasiswa FMIPA.";
  const tanggal = formatTanggal(pengumuman.tanggal);
  const gambarValid = validasiUrlGambarPengumuman(pengumuman.gambar_url);
  const pathKanonik = `/pengumuman/${pengumuman.slug}`;

  return {
    title: `${pengumuman.judul} | DPM FMIPA`,
    description: deskripsi,
    alternates: {
      canonical: pathKanonik,
    },
    openGraph: {
      type: "article",
      locale: "id_ID",
      siteName: "DPM FMIPA",
      title: pengumuman.judul,
      description: deskripsi,
      publishedTime: tanggal.dateTime,
      url: pathKanonik,
      ...(gambarValid
        ? { images: [{ url: gambarValid, alt: pengumuman.judul }] }
        : {}),
    },
    twitter: {
      card: gambarValid ? "summary_large_image" : "summary",
      title: pengumuman.judul,
      description: deskripsi,
      ...(gambarValid ? { images: [gambarValid] } : {}),
    },
  };
}

function IkonPanahKiri() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="transition-transform duration-150 ease-clearday group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
    >
      <path d="M12.5 8H3.5M7.25 4.25 3.5 8l3.75 3.75" />
    </svg>
  );
}

function LengkungBawah() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 84"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-[36px] w-full fill-surface md:h-[58px] lg:h-[72px]"
    >
      <path d="M0 0 Q720 168 1440 0 L1440 84 L0 84 Z" />
    </svg>
  );
}

function KerangkaDetailPengumuman() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat detail pengumuman...</span>
      <div aria-hidden="true">
        <div className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[104px] pb-[88px] md:-mt-[94px] md:pt-[128px] md:pb-[108px]">
          <div className="mx-auto w-full max-w-[840px] px-space-base sm:px-space-lg">
            <div className="h-11 w-48 rounded-pill bg-white/30 motion-safe:animate-pulse" />
            <div className="mt-space-lg flex items-center gap-2.5">
              <div className="h-7 w-32 rounded-pill bg-white/25 motion-safe:animate-pulse" />
              <div className="h-4 w-28 rounded-xs bg-white/20 motion-safe:animate-pulse" />
            </div>
            <div className="mt-4 h-10 w-11/12 rounded-xs bg-white/25 motion-safe:animate-pulse" />
            <div className="mt-2.5 h-10 w-2/3 rounded-xs bg-white/20 motion-safe:animate-pulse" />
          </div>
          <LengkungBawah />
        </div>

        <div className="mx-auto w-full max-w-[840px] px-space-base pb-space-xxxl sm:px-space-lg lg:pb-space-section">
          <div className="relative z-20 -mt-10 rounded-[30px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md md:-mt-12">
            <div className="rounded-[24px] border border-[#dce8fb] bg-surface-card p-6 sm:p-9 md:p-11">
              <div className="mb-space-xl aspect-video w-full rounded-[18px] bg-tint motion-safe:animate-pulse" />
              <div className="space-y-space-base">
                <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-5 w-10/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
                <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PesanGagalDetail() {
  return (
    <>
      <div className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[104px] pb-[88px] md:-mt-[94px] md:pt-[128px] md:pb-[108px]">
        <div className="mx-auto w-full max-w-[840px] px-space-base sm:px-space-lg">
          <Link
            href="/pengumuman"
            className="group inline-flex min-h-11 items-center gap-2 rounded-pill bg-white px-4 text-label font-semibold text-[#0e3a9c] shadow-xs transition-colors duration-150 ease-clearday hover:bg-[#edf4ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
          >
            <IkonPanahKiri />
            <span>Kembali ke Pengumuman</span>
          </Link>
        </div>
        <LengkungBawah />
      </div>

      <div className="mx-auto w-full max-w-[840px] px-space-base pb-space-xxxl sm:px-space-lg lg:pb-space-section">
        <div
          role="alert"
          className="relative z-20 -mt-10 rounded-[30px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md md:-mt-12"
        >
          <div className="flex flex-col items-center gap-space-sm rounded-[24px] border border-error/25 bg-error-container px-space-lg py-space-xl text-center">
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
              Detail pengumuman tidak dapat dimuat
            </p>
            <p className="max-w-[44ch] text-body text-error">
              Terjadi gangguan saat mengambil data dari server. Silakan muat
              ulang halaman beberapa saat lagi atau kembali ke daftar pengumuman.
            </p>
            <div className="mt-space-sm flex flex-wrap items-center justify-center gap-space-sm">
              <TombolMuatUlang className="" />
              <Link
                href="/pengumuman"
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
              >
                Kembali ke Pengumuman
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

async function KontenDetailPengumuman({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Tunda pembacaan params dan database ke dalam Suspense agar rute dinamis aman tanpa generateStaticParams.
  await connection();
  const { slug: slugMentah } = await params;
  const slugValid = validasiSlug(slugMentah);

  if (!slugValid) {
    notFound();
  }

  let pengumuman: Pengumuman | null;
  try {
    pengumuman = await ambilPengumumanBySlug(slugValid);
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalDetail />;
  }

  if (!pengumuman) {
    notFound();
  }

  const tanggal = formatTanggal(pengumuman.tanggal);
  const gambarValid = validasiUrlGambarPengumuman(pengumuman.gambar_url);
  const isiAman = bersihkanHtml(pengumuman.isi);

  return (
    <article>
      <header className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[104px] pb-[88px] text-on-sky md:-mt-[94px] md:pt-[128px] md:pb-[108px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[220px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.38)_0%,rgba(191,224,255,0)_72%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[840px] px-space-base sm:px-space-lg">
          <Link
            href="/pengumuman"
            className="group inline-flex min-h-11 items-center gap-2 rounded-pill bg-white px-4 text-label font-semibold text-[#0e3a9c] shadow-xs transition-colors duration-150 ease-clearday hover:bg-[#edf4ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
          >
            <IkonPanahKiri />
            <span>Kembali ke Pengumuman</span>
          </Link>

          <div className="mt-space-lg flex flex-wrap items-center gap-2.5">
            <time
              dateTime={tanggal.dateTime}
              className="inline-flex items-center rounded-pill bg-sky-glass px-3.5 py-1 text-[13px] font-medium tabular-nums lining-nums text-on-sky"
            >
              {tanggal.teks}
            </time>
            <span className="text-[13px] font-medium text-on-sky-variant">
              Pengumuman Resmi
            </span>
          </div>

          <h1 className="mt-3.5 break-words font-heading text-[28px] leading-[1.18] font-semibold tracking-[-0.025em] text-on-sky sm:text-[36px] lg:text-[42px]">
            {pengumuman.judul}
          </h1>
        </div>

        <LengkungBawah />
      </header>

      <div className="mx-auto w-full max-w-[840px] px-space-base pb-space-xxxl sm:px-space-lg lg:pb-space-section">
        <div className="relative z-20 -mt-10 rounded-[30px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md md:-mt-12">
          <div className="rounded-[24px] border border-[#dce8fb] bg-surface-card p-6 sm:p-9 md:p-11">
            {gambarValid ? (
              <div className="mb-space-xl">
                <VisualPengumuman
                  gambarUrl={gambarValid}
                  judul={pengumuman.judul}
                  varian="detail"
                  prioritas
                />
              </div>
            ) : null}

            {/* Isi HTML sudah dibersihkan di server melalui bersihkanHtml() sebelum dirender. */}
            <div
              className="isi-pengumuman"
              dangerouslySetInnerHTML={{ __html: isiAman }}
            />

            <footer className="mt-space-xxl flex flex-col items-start justify-between gap-space-base border-t border-hairline pt-space-xl sm:flex-row sm:items-center">
              <p className="text-[13.5px] font-medium tabular-nums lining-nums text-on-surface-variant">
                Diterbitkan pada {tanggal.teks}
              </p>

              <Link
                href="/pengumuman"
                className="inline-flex min-h-12 items-center justify-center rounded-pill border border-[#c7d9f5] bg-surface-card px-6 text-button text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-[#eef5ff] active:bg-tint motion-reduce:transition-none"
              >
                Kembali ke Pengumuman
              </Link>
            </footer>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function DetailPengumumanPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<KerangkaDetailPengumuman />}>
      <KontenDetailPengumuman params={params} />
    </Suspense>
  );
}
