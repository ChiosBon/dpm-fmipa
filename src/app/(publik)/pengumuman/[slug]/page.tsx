import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { GambarPengumuman } from "@/components/gambar-pengumuman";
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

function TautanKembaliAtas() {
  return (
    <Link
      href="/pengumuman"
      className="group inline-flex min-h-11 items-center gap-1.5 rounded-xs pr-space-sm text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover active:text-primary-pressed motion-reduce:transition-none"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="transition-transform duration-150 ease-clearday group-hover:-translate-x-1 motion-reduce:transition-none"
      >
        <path d="M12.5 8H3.5M7.25 4.25L3.5 8L7.25 11.75" />
      </svg>
      <span className="clearday-footer-link-label">Kembali ke Pengumuman</span>
    </Link>
  );
}

function KerangkaDetailPengumuman() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat detail pengumuman...</span>
      <div aria-hidden="true" className="mt-space-lg">
        <div className="border-b border-hairline pb-space-lg md:pb-space-xl">
          <div className="h-4 w-36 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="mt-space-md h-9 w-11/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="mt-space-sm h-9 w-3/4 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        </div>

        <div className="mt-space-xl space-y-space-base">
          <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="h-5 w-10/12 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="h-5 w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="h-5 w-4/5 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function PesanGagalDetail() {
  return (
    <div
      role="alert"
      className="mt-space-xl rounded-xl bg-surface-tray p-2"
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
          Detail pengumuman tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data dari server. Silakan muat ulang
          halaman beberapa saat lagi atau kembali ke daftar pengumuman.
        </p>
        <Link
          href="/pengumuman"
          className="mt-space-sm inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
        >
          Kembali ke Pengumuman
        </Link>
      </div>
    </div>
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
    <article className="mt-space-lg">
      <header className="border-b border-hairline pb-space-lg md:pb-space-xl">
        <time
          dateTime={tanggal.dateTime}
          className="block font-sans text-label font-medium text-on-surface-variant"
        >
          {tanggal.teks}
        </time>
        <h1 className="mt-space-sm break-words font-heading text-headline text-on-surface">
          {pengumuman.judul}
        </h1>
      </header>

      {gambarValid ? (
        <div className="mt-space-xl">
          <GambarPengumuman
            gambarUrl={gambarValid}
            judul={pengumuman.judul}
            ukuran="detail"
            prioritas
          />
        </div>
      ) : null}

      {/* Isi HTML sudah dibersihkan di server melalui bersihkanHtml() sebelum dirender. */}
      <div
        className="isi-pengumuman mt-space-xl"
        dangerouslySetInnerHTML={{ __html: isiAman }}
      />

      <div className="mt-space-xxl border-t border-hairline pt-space-xl">
        <Link
          href="/pengumuman"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
        >
          Kembali ke Pengumuman
        </Link>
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
    <div className="mx-auto w-full max-w-[780px] px-space-base pt-space-xl pb-space-xxxl sm:px-space-lg md:pt-space-xxl lg:pb-space-section">
      <TautanKembaliAtas />
      <Suspense fallback={<KerangkaDetailPengumuman />}>
        <KontenDetailPengumuman params={params} />
      </Suspense>
    </div>
  );
}
