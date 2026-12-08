import Link from "next/link";
import { LogoDpm } from "@/components/logo-dpm";
import { SketsaGedungHero } from "./sketsa-gedung-hero";
import { TeksHeroInteraktif } from "./teks-hero-interaktif";

export function Hero() {
  return (
    <section
      aria-labelledby="judul-beranda"
      className="clearday-sky-panel relative -mt-[76px] flex min-h-[100svh] flex-col items-center justify-center overflow-hidden pt-[108px] pb-[200px] text-on-sky md:-mt-[94px] md:pt-[118px] md:pb-[248px] lg:pt-[112px] lg:pb-[264px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.42)_0%,rgba(191,224,255,0)_72%)] md:h-[430px]"
      />

      <div className="hero-sketsa-masuk pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[210px] w-full sm:h-[275px] md:h-[325px] lg:h-[360px] xl:h-[410px]">
        <SketsaGedungHero />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-lg text-center md:px-space-xl">
        <div
          aria-hidden="true"
          className="hero-reveal mb-space-base flex items-center justify-center md:mb-space-lg"
        >
          <LogoDpm ukuran="hero" prioritas />
        </div>

        <TeksHeroInteraktif />

        {/* TODO: Ganti deskripsi sementara ini dengan profil singkat resmi DPM FMIPA. */}
        <p className="hero-reveal mt-space-base max-w-[580px] text-[15.5px] leading-[1.65] font-medium text-[#eef5ff] [animation-delay:280ms] sm:mt-space-lg sm:text-body-lg">
          Dewan Perwakilan Mahasiswa FMIPA,{" "}
          <span className="sm:mt-1 sm:block">
            wadah perwakilan dan penyalur{" "}
            <span className="hero-sorot-aspirasi inline-block rounded-[8px] bg-white px-2.5 py-0.5 font-semibold text-[#091c47] shadow-[0_8px_20px_-6px_rgba(9,28,71,0.3)]">
              aspirasi mahasiswa
            </span>.
          </span>
        </p>

        <div className="hero-reveal mt-space-lg flex w-full max-w-[380px] flex-col items-stretch justify-center gap-space-sm [animation-delay:380ms] sm:mt-space-xl sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-space-md">
          <Link
            href="/pengumuman"
            className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-pill bg-[#091c47] px-6 py-2.5 text-button whitespace-nowrap text-white shadow-[0_12px_26px_rgba(9,28,71,0.34)] transition-colors duration-150 ease-clearday hover:bg-[#112d6b] active:bg-[#071538] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Lihat Pengumuman</span>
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
              className="transition-transform duration-150 ease-clearday group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
            </svg>
          </Link>

          <Link
            href="/tentang"
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-white px-7 py-2.5 text-button whitespace-nowrap text-[#0b1220] shadow-[0_12px_26px_rgba(9,28,71,0.18)] transition-colors duration-150 ease-clearday hover:bg-[#eef4ff] active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Tentang DPM
          </Link>
        </div>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 97"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-[36px] w-full fill-surface md:h-[64px] lg:h-[84px]"
      >
        <path d="M0 0 Q720 192 1440 0 L1440 97 L0 97 Z" />
      </svg>
    </section>
  );
}
