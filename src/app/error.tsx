"use client";

import Link from "next/link";

export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <section
      aria-labelledby="judul-galat-halaman"
      className="mx-auto flex w-full max-w-container flex-col items-center px-space-base py-space-xxxl text-center sm:px-space-lg md:px-space-xl lg:py-space-section"
    >
      <span className="inline-flex h-8 items-center rounded-pill bg-error-container px-3.5 font-sans text-label font-semibold text-error">
        Terjadi kendala
      </span>

      <h1
        id="judul-galat-halaman"
        className="mt-space-base max-w-[760px] font-heading text-headline text-on-surface"
      >
        Halaman belum dapat ditampilkan
      </h1>

      <p className="mt-space-base max-w-[560px] text-body-lg text-on-surface-variant">
        Terjadi gangguan sementara saat memuat halaman ini. Silakan coba muat
        ulang beberapa saat lagi.
      </p>

      <div className="mt-space-xl flex flex-wrap items-center justify-center gap-space-md">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-12 items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
        >
          Coba lagi
        </button>

        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </section>
  );
}
