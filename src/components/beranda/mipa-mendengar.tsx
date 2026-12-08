import Link from "next/link";
import { TombolFormAspirasi } from "@/components/tombol-form-aspirasi";
import { KONTEN_MIPA_MENDENGAR } from "@/content/mipa-mendengar";
import { MipaMendengarInteraktif } from "./mipa-mendengar-interaktif";
import { UngkapGulir } from "./ungkap-gulir";

export function MipaMendengar() {
  return (
    <section
      id="mipa-mendengar"
      aria-labelledby="judul-mipa-mendengar"
      className="mx-auto w-full max-w-container scroll-mt-20 px-space-base pb-space-lg sm:px-space-lg md:scroll-mt-24 md:px-space-xl md:pb-space-xl"
    >
      <UngkapGulir>
        <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(145deg,#0d389a_0%,#1552c8_50%,#1b63d6_100%)] px-space-lg py-space-xxl text-on-sky shadow-[0_28px_60px_-24px_rgba(18,52,120,0.34)] sm:px-space-xl md:rounded-[30px] md:px-space-xxl md:py-[68px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 420 420"
            className="pointer-events-none absolute -top-20 -right-20 h-[320px] w-[320px] text-white/12 md:h-[420px] md:w-[420px]"
            fill="none"
          >
            <circle cx="210" cy="210" r="92" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="210" cy="210" r="144" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="210" cy="210" r="196" stroke="currentColor" strokeWidth="1.25" />
          </svg>

          <div className="relative z-10 grid gap-space-xl lg:grid-cols-12 lg:items-center lg:gap-space-xxl">
            <div className="flex flex-col items-start gap-space-base text-left lg:col-span-5">
              <div className="inline-flex h-8 items-center gap-2 rounded-pill bg-sky-glass pr-3.5 pl-1.5 text-label text-on-sky">
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-5 items-center justify-center rounded-pill bg-surface-card text-primary"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.53L4 19.5l1.47-4.53A7.5 7.5 0 1 1 20 11.5Z" />
                  </svg>
                </span>
                <span>Kanal Aspirasi Resmi</span>
              </div>

              <h2
                id="judul-mipa-mendengar"
                className="font-heading text-headline text-on-sky"
              >
                MIPA Mendengar
              </h2>

              <p className="max-w-[44ch] text-body-lg text-on-sky-variant">
                {KONTEN_MIPA_MENDENGAR.pengantar}
              </p>

              <div className="flex w-full flex-col items-stretch gap-space-sm pt-space-xs sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-space-md">
                <TombolFormAspirasi varian="di-latar-biru" />
                <Link
                  href="/mipa-mendengar"
                  className="inline-flex min-h-12 items-center justify-center rounded-pill bg-sky-glass px-5 text-button whitespace-nowrap text-on-sky transition-colors duration-150 ease-clearday hover:bg-[#0b1220]/30 active:bg-[#0b1220]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-sky"
                >
                  Pelajari alur penyampaian
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <MipaMendengarInteraktif />
            </div>
          </div>
        </div>
      </UngkapGulir>
    </section>
  );
}
