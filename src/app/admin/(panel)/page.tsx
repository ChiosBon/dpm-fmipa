import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { KepalaHalamanAdmin } from "@/components/admin/kepala-halaman-admin";
import { TombolMuatUlang } from "@/components/tombol-muat-ulang";
import { pastikanAdmin } from "@/lib/auth";
import {
  ambilRingkasanDashboardAdmin,
  type RingkasanDashboardAdmin,
  type RingkasanJumlahAdmin,
} from "@/lib/data/admin-ringkasan";
import { labelJenis } from "@/lib/label";
import { formatTanggal } from "@/lib/tanggal";

export const metadata: Metadata = {
  title: "Panel Admin | DPM FMIPA",
  description: "Panel pengelolaan konten website DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

const JUMLAH_SEGMEN = 20;

function hitungSegmen(jumlah: RingkasanJumlahAdmin): {
  segmenPengumuman: number;
  segmenAnggota: number;
  segmenProdukHukum: number;
} {
  if (jumlah.total <= 0) {
    return { segmenPengumuman: 0, segmenAnggota: 0, segmenProdukHukum: 0 };
  }

  let segmenPengumuman =
    jumlah.pengumuman > 0
      ? Math.max(1, Math.round((jumlah.pengumuman / jumlah.total) * JUMLAH_SEGMEN))
      : 0;
  let segmenAnggota =
    jumlah.anggota > 0
      ? Math.max(1, Math.round((jumlah.anggota / jumlah.total) * JUMLAH_SEGMEN))
      : 0;
  let segmenProdukHukum =
    jumlah.produkHukum > 0
      ? Math.max(1, Math.round((jumlah.produkHukum / jumlah.total) * JUMLAH_SEGMEN))
      : 0;

  while (segmenPengumuman + segmenAnggota + segmenProdukHukum > JUMLAH_SEGMEN) {
    if (
      segmenPengumuman >= segmenAnggota &&
      segmenPengumuman >= segmenProdukHukum &&
      segmenPengumuman > 1
    ) {
      segmenPengumuman -= 1;
    } else if (segmenAnggota >= segmenProdukHukum && segmenAnggota > 1) {
      segmenAnggota -= 1;
    } else if (segmenProdukHukum > 1) {
      segmenProdukHukum -= 1;
    } else {
      break;
    }
  }

  return { segmenPengumuman, segmenAnggota, segmenProdukHukum };
}

function IkonModul({ id }: { id: "pengumuman" | "anggota" | "produk-hukum" }) {
  if (id === "pengumuman") {
    return (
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
        <path d="M5 4.5h11.5a1.5 1.5 0 0 1 1.5 1.5v12a2 2 0 0 0 2 2H6.5A2.5 2.5 0 0 1 4 17.5V5.5a1 1 0 0 1 1-1Z" />
        <path d="M18 8.5h1.5A1.5 1.5 0 0 1 21 10v8a2 2 0 0 1-2 2" />
        <path d="M7.75 9h6.5M7.75 12.5h6.5M7.75 16h4" />
      </svg>
    );
  }

  if (id === "anggota") {
    return (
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
        <circle cx="9" cy="8" r="3.5" />
        <path d="M3 19.25a6 6 0 0 1 12 0" />
        <path d="M16.25 6.2a3 3 0 0 1 0 5.6" />
        <path d="M18.25 14.3a5.25 5.25 0 0 1 2.75 4.95" />
      </svg>
    );
  }

  return (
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
      <path d="M14 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5L14 3.5Z" />
      <path d="M14 3.5v5h5" />
      <path d="M9 13h6M9 16.5h4" />
    </svg>
  );
}

function KerangkaDashboardAdmin() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat ringkasan panel admin...</span>
      <div aria-hidden="true" className="space-y-space-xl">
        <div className="border-b border-hairline pb-space-lg">
          <div className="h-9 w-44 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="mt-space-sm h-5 w-80 max-w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        </div>

        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, indeks) => (
            <div key={indeks} className="rounded-xl bg-surface-tray p-1.5">
              <div className="h-[148px] rounded-lg border border-hairline bg-surface-card p-6 motion-safe:animate-pulse" />
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-surface-tray p-1.5">
          <div className="h-[116px] rounded-lg border border-hairline bg-surface-card p-6 motion-safe:animate-pulse" />
        </div>

        <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
          <div className="rounded-xl bg-surface-tray p-1.5">
            <div className="h-[240px] rounded-lg border border-hairline bg-surface-card p-6 motion-safe:animate-pulse" />
          </div>
          <div className="rounded-xl bg-surface-tray p-1.5">
            <div className="h-[240px] rounded-lg border border-hairline bg-surface-card p-6 motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PesanGagalDashboard() {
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
          Ringkasan admin tidak dapat dimuat
        </p>
        <p className="max-w-[44ch] text-body text-error">
          Terjadi gangguan saat mengambil data terbaru dari server. Silakan muat
          ulang halaman beberapa saat lagi.
        </p>
        <TombolMuatUlang />
      </div>
    </div>
  );
}

async function IsiDashboardAdmin() {
  await connection();
  const pengguna = await pastikanAdmin();

  let ringkasan: RingkasanDashboardAdmin;
  try {
    ringkasan = await ambilRingkasanDashboardAdmin();
  } catch (error) {
    unstable_rethrow(error);
    return <PesanGagalDashboard />;
  }

  const { segmenPengumuman, segmenAnggota, segmenProdukHukum } = hitungSegmen(
    ringkasan.jumlah,
  );

  const kartuModul = [
    {
      id: "pengumuman" as const,
      nama: "Pengumuman",
      jumlah: ringkasan.jumlah.pengumuman,
      deskripsi: "Berita dan informasi kegiatan di situs publik.",
      href: "/admin/pengumuman",
    },
    {
      id: "anggota" as const,
      nama: "Anggota",
      jumlah: ringkasan.jumlah.anggota,
      deskripsi: "Susunan pimpinan inti dan komisi parlemen.",
      href: "/admin/anggota",
    },
    {
      id: "produk-hukum" as const,
      nama: "Produk Hukum",
      jumlah: ringkasan.jumlah.produkHukum,
      deskripsi: "Dokumen peraturan, UU, ketetapan, dan keputusan.",
      href: "/admin/produk-hukum",
    },
  ];

  return (
    <div className="space-y-space-xl md:space-y-space-xxl">
      <KepalaHalamanAdmin
        judul="Ringkasan"
        deskripsi={
          pengguna.email
            ? `Selamat datang kembali, ${pengguna.email}.`
            : "Pantau dan kelola konten website DPM FMIPA."
        }
      />

      <section aria-labelledby="judul-statistik-modul">
        <h2 id="judul-statistik-modul" className="sr-only">
          Jumlah data tiap modul
        </h2>

        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
          {kartuModul.map((modul) => (
            <Link
              key={modul.id}
              href={modul.href}
              className="group block rounded-xl bg-surface-tray p-1.5 transition-colors duration-150 ease-clearday hover:bg-[#e6eefb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
            >
              <div className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-6 transition-colors duration-150 ease-clearday group-hover:border-hairline-strong motion-reduce:transition-none">
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-tint text-primary">
                    <IkonModul id={modul.id} />
                  </span>
                  <span className="font-sans text-figure leading-none font-semibold tabular-nums lining-nums text-on-surface">
                    {modul.jumlah}
                  </span>
                </div>

                <h3 className="mt-5 font-heading text-title-sm text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary motion-reduce:transition-none">
                  {modul.nama}
                </h3>
                <p className="mt-1.5 text-body text-on-surface-variant">
                  {modul.deskripsi}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="judul-total-konten"
        className="rounded-xl bg-surface-tray p-1.5"
      >
        <div className="rounded-lg border border-hairline bg-surface-card p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="judul-total-konten"
              className="font-heading text-title-sm text-on-surface"
            >
              Total Konten
            </h2>
            <p className="font-sans text-label font-semibold tabular-nums lining-nums text-on-surface">
              {ringkasan.jumlah.total} data
            </p>
          </div>

          <div
            aria-hidden="true"
            className="mt-4 flex items-center gap-1"
          >
            {Array.from({ length: JUMLAH_SEGMEN }).map((_, indeks) => {
              let kelasWarna = "bg-surface-tray";
              if (indeks < segmenPengumuman) {
                kelasWarna = "bg-primary";
              } else if (indeks < segmenPengumuman + segmenAnggota) {
                kelasWarna = "bg-[#4a90ea]";
              } else if (
                indeks <
                segmenPengumuman + segmenAnggota + segmenProdukHukum
              ) {
                kelasWarna = "bg-[#93c5fd]";
              }

              return (
                <span
                  key={indeks}
                  className={`h-4 flex-1 rounded-full ${kelasWarna}`}
                />
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-caption font-medium text-on-surface-variant tabular-nums lining-nums">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-primary"
              />
              <span>Pengumuman ({ringkasan.jumlah.pengumuman})</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#4a90ea]"
              />
              <span>Anggota ({ringkasan.jumlah.anggota})</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#93c5fd]"
              />
              <span>Produk Hukum ({ringkasan.jumlah.produkHukum})</span>
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
        <section
          aria-labelledby="judul-pengumuman-terbaru-admin"
          className="rounded-xl bg-surface-tray p-1.5"
        >
          <div className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-6">
            <div className="flex items-center justify-between gap-3 border-b border-hairline pb-4">
              <h2
                id="judul-pengumuman-terbaru-admin"
                className="font-heading text-title-sm text-on-surface"
              >
                Pengumuman Terbaru
              </h2>
              <Link
                href="/admin/pengumuman"
                className="inline-flex min-h-11 shrink-0 items-center rounded-xs px-2 text-label font-medium text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 motion-reduce:transition-none"
              >
                Lihat semua
              </Link>
            </div>

            {ringkasan.pengumumanTerbaru.length === 0 ? (
              <p className="py-space-xl text-center text-body text-on-surface-variant">
                Belum ada pengumuman yang dipublikasikan.
              </p>
            ) : (
              <ul role="list" className="divide-y divide-hairline">
                {ringkasan.pengumumanTerbaru.map((item) => {
                  const tanggal = formatTanggal(item.tanggal);
                  return (
                    <li key={item.id}>
                      <Link
                        href={`/admin/pengumuman/${encodeURIComponent(item.id)}/ubah`}
                        className="group block py-4 transition-colors duration-150 ease-clearday first:pt-4 last:pb-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                      >
                        <time
                          dateTime={tanggal.dateTime}
                          className="block font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant"
                        >
                          {tanggal.teks}
                        </time>
                        <p className="mt-1 line-clamp-1 font-heading text-[16px] font-semibold text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary motion-reduce:transition-none">
                          {item.judul}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <section
          aria-labelledby="judul-produk-hukum-terbaru-admin"
          className="rounded-xl bg-surface-tray p-1.5"
        >
          <div className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-6">
            <div className="flex items-center justify-between gap-3 border-b border-hairline pb-4">
              <h2
                id="judul-produk-hukum-terbaru-admin"
                className="font-heading text-title-sm text-on-surface"
              >
                Produk Hukum Terbaru
              </h2>
              <Link
                href="/admin/produk-hukum"
                className="inline-flex min-h-11 shrink-0 items-center rounded-xs px-2 text-label font-medium text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 motion-reduce:transition-none"
              >
                Lihat semua
              </Link>
            </div>

            {ringkasan.produkHukumTerbaru.length === 0 ? (
              <p className="py-space-xl text-center text-body text-on-surface-variant">
                Belum ada produk hukum yang ditambahkan.
              </p>
            ) : (
              <ul role="list" className="divide-y divide-hairline">
                {ringkasan.produkHukumTerbaru.map((dokumen) => (
                  <li key={dokumen.id}>
                    <Link
                      href={`/admin/produk-hukum/${encodeURIComponent(dokumen.id)}/ubah`}
                      className="group block py-4 transition-colors duration-150 ease-clearday first:pt-4 last:pb-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                    >
                      <p className="font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant">
                        {labelJenis(dokumen.jenis)} · {dokumen.tahun}
                      </p>
                      <p className="mt-1 line-clamp-1 font-heading text-[16px] font-semibold text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary motion-reduce:transition-none">
                        {dokumen.judul}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<KerangkaDashboardAdmin />}>
      <IsiDashboardAdmin />
    </Suspense>
  );
}
