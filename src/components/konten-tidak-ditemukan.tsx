import Link from "next/link";

export function KontenTidakDitemukan() {
  return (
    <section
      aria-labelledby="judul-tidak-ditemukan"
      className="mx-auto flex w-full max-w-container flex-col items-center px-space-base py-space-xxxl text-center sm:px-space-lg md:px-space-xl lg:py-space-section"
    >
      <span className="inline-flex h-8 items-center rounded-pill bg-tint px-3.5 font-sans text-label font-semibold tabular-nums lining-nums text-primary">
        404
      </span>

      <h1
        id="judul-tidak-ditemukan"
        className="mt-space-base max-w-[760px] font-heading text-headline text-on-surface"
      >
        Halaman tidak ditemukan
      </h1>

      <p className="mt-space-base max-w-[560px] text-body-lg text-on-surface-variant">
        Halaman atau pengumuman yang kamu cari tidak tersedia atau alamatnya
        sudah berubah.
      </p>

      <div className="mt-space-xl flex flex-wrap items-center justify-center gap-space-md">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
        >
          Kembali ke Beranda
        </Link>

        <Link
          href="/pengumuman"
          className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
        >
          Lihat Pengumuman
        </Link>
      </div>
    </section>
  );
}
