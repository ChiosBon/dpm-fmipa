import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { pastikanAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Panel Admin | DPM FMIPA",
  description: "Panel pengelolaan konten website DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

const DAFTAR_MODUL = [
  {
    id: "pengumuman",
    nama: "Pengumuman",
    deskripsi: "Kelola berita, informasi kegiatan, dan gambar pengumuman.",
    href: "/admin/pengumuman",
  },
  {
    id: "anggota",
    nama: "Anggota",
    deskripsi: "Atur susunan pimpinan, komisi, dan foto anggota parlemen.",
    href: "/admin/anggota",
  },
  {
    id: "produk-hukum",
    nama: "Produk Hukum",
    deskripsi: "Unggah dan kelola dokumen PDF peraturan serta ketetapan DPM.",
    href: null,
  },
] as const;

function KerangkaDashboardAdmin() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat panel admin...</span>
      <div aria-hidden="true">
        <div className="h-9 w-48 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="mt-space-sm h-5 w-80 max-w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="mt-space-xs h-4 w-56 rounded-xs bg-surface-tray motion-safe:animate-pulse" />

        <div className="mt-space-xl grid grid-cols-1 gap-space-base sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, indeks) => (
            <div key={indeks} className="rounded-xl bg-surface-tray p-2">
              <div className="h-40 rounded-lg border border-hairline bg-surface-card p-space-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

async function IsiDashboardAdmin() {
  await connection();
  const pengguna = await pastikanAdmin();

  return (
    <section aria-labelledby="judul-panel-admin">
      <div className="border-b border-hairline pb-space-lg">
        <h1
          id="judul-panel-admin"
          className="font-heading text-headline text-on-surface"
        >
          Panel Admin
        </h1>
        <p className="mt-space-sm max-w-[60ch] text-body-lg text-on-surface-variant">
          Selamat datang di panel pengelolaan konten website DPM FMIPA.
        </p>
        {pengguna.email ? (
          <p className="mt-space-sm text-label text-on-surface-variant">
            Masuk sebagai{" "}
            <span className="font-medium text-on-surface">{pengguna.email}</span>
          </p>
        ) : null}
      </div>

      <div className="mt-space-xl">
        <h2 className="font-heading text-title text-on-surface">
          Modul Pengelolaan
        </h2>

        <ul
          role="list"
          className="mt-space-lg grid list-none grid-cols-1 gap-space-base sm:grid-cols-2 lg:grid-cols-3"
        >
          {DAFTAR_MODUL.map((modul) => (
            <li key={modul.id} className="min-w-0">
              {modul.href ? (
                <Link
                  href={modul.href}
                  className="group flex h-full flex-col justify-between rounded-lg border border-hairline bg-surface-card p-space-lg transition-colors duration-150 ease-clearday hover:border-hairline-strong hover:bg-surface active:border-primary/40 active:bg-tint/40 motion-reduce:transition-none"
                >
                  <div>
                    <span className="inline-flex h-7 items-center rounded-pill bg-tint px-3 text-caption font-medium text-primary">
                      Tersedia
                    </span>
                    <h3 className="mt-space-base font-heading text-title-sm text-on-surface">
                      {modul.nama}
                    </h3>
                    <p className="mt-space-sm text-body text-on-surface-variant">
                      {modul.deskripsi}
                    </p>
                  </div>

                  <span className="mt-space-lg inline-flex items-center gap-1.5 text-button text-primary transition-colors duration-150 ease-clearday group-hover:text-primary-hover group-hover:underline group-hover:underline-offset-4 motion-reduce:transition-none">
                    <span>Buka daftar</span>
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
                      className="shrink-0 transition-transform duration-150 ease-clearday group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
                    >
                      <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
                    </svg>
                  </span>
                </Link>
              ) : (
                <article className="flex h-full flex-col justify-between rounded-lg border border-hairline bg-surface-card p-space-lg">
                  <div>
                    <span className="inline-flex h-7 items-center rounded-pill bg-surface-tray px-3 text-caption font-medium text-on-surface-variant">
                      Segera tersedia
                    </span>
                    <h3 className="mt-space-base font-heading text-title-sm text-on-surface">
                      {modul.nama}
                    </h3>
                    <p className="mt-space-sm text-body text-on-surface-variant">
                      {modul.deskripsi}
                    </p>
                  </div>
                </article>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<KerangkaDashboardAdmin />}>
      <IsiDashboardAdmin />
    </Suspense>
  );
}
