import Link from "next/link";

export function Hero() {
  return (
    <section
      aria-labelledby="judul-beranda"
      className="clearday-sky-panel relative -mt-[76px] overflow-x-clip pt-[116px] pb-[96px] text-on-sky sm:pt-[128px] md:-mt-[94px] md:pt-[148px] md:pb-[136px] lg:pt-[160px] lg:pb-[168px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-10 mx-auto h-[220px] w-full max-w-[960px] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.34)_0%,rgba(255,255,255,0)_70%)] md:-bottom-12 md:h-[280px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-lg text-center md:px-space-xl">
        {/* TODO: Ganti tanda cincin besar sementara ini dengan logo resmi DPM FMIPA. */}
        <div
          aria-hidden="true"
          className="hero-reveal mb-space-lg flex items-center justify-center md:mb-space-xl"
        >
          <span className="clearday-ring-sky clearday-spin block h-14 w-14 rounded-pill md:h-16 md:w-16 lg:h-[72px] lg:w-[72px]" />
        </div>

        <h1
          id="judul-beranda"
          className="hero-reveal max-w-[880px] font-heading text-display text-on-sky [animation-delay:70ms]"
        >
          DPM FMIPA
        </h1>

        {/* TODO: Ganti deskripsi sementara ini dengan profil singkat resmi DPM FMIPA. */}
        <p className="hero-reveal mt-space-base max-w-[560px] text-body-lg text-on-sky-variant [animation-delay:140ms] md:mt-space-lg">
          Dewan Perwakilan Mahasiswa Fakultas Matematika dan Ilmu Pengetahuan
          Alam merupakan lembaga legislatif mahasiswa di lingkungan FMIPA. Situs
          ini menyajikan informasi kepengurusan, produk hukum, pengumuman
          terbaru, serta saluran aspirasi bagi seluruh mahasiswa FMIPA.
        </p>

        <div className="hero-reveal mt-space-xl flex w-full max-w-[400px] flex-col items-stretch justify-center gap-space-md [animation-delay:210ms] sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
          <Link
            href="/pengumuman"
            className="group inline-flex min-h-12 items-center justify-center gap-4 rounded-pill bg-inverse-surface py-2 pr-2 pl-6 text-button whitespace-nowrap text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-sky"
          >
            <span>Lihat Pengumuman</span>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-surface-card text-on-surface"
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
                className="transition-transform duration-150 ease-clearday group-hover:translate-x-0.5"
              >
                <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
              </svg>
            </span>
          </Link>

          <Link
            href="/tentang"
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-surface-card px-6 py-2 text-button whitespace-nowrap text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-sky"
          >
            Tentang DPM
          </Link>
        </div>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 97"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-[40px] w-full fill-surface md:h-[72px] lg:h-[96px]"
      >
        <path d="M0 0 Q720 192 1440 0 L1440 97 L0 97 Z" />
      </svg>
    </section>
  );
}
