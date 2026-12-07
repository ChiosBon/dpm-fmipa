import Link from "next/link";
import { TombolFormAspirasi } from "@/components/tombol-form-aspirasi";

export function MipaMendengar() {
  return (
    <section
      aria-labelledby="judul-mipa-mendengar"
      className="mx-auto w-full max-w-container px-space-base pb-space-lg sm:px-space-lg md:px-space-xl md:pb-space-xl"
    >
      <div className="rounded-xl bg-gradient-to-b from-sky-top to-sky px-space-lg py-space-xxl text-on-sky sm:px-space-xl md:px-space-xxl md:py-space-xxxl lg:px-space-xxxl">
        <div className="flex flex-col items-start gap-space-xl lg:flex-row lg:items-center lg:justify-between lg:gap-space-xxl">
          <div className="flex max-w-[560px] flex-col gap-space-base text-left">
            <h2
              id="judul-mipa-mendengar"
              className="font-heading text-headline text-on-sky"
            >
              MIPA Mendengar
            </h2>
            <p className="text-body-lg text-on-sky-variant">
              Saluran resmi bagi mahasiswa untuk menyampaikan aspirasi, kritik,
              saran, atau pengaduan kepada DPM FMIPA.
            </p>
          </div>

          <div className="flex w-full flex-col items-stretch gap-space-sm sm:w-auto sm:items-start lg:shrink-0 lg:items-end">
            <TombolFormAspirasi varian="di-latar-biru" />
            <Link
              href="/mipa-mendengar"
              className="inline-flex min-h-11 items-center justify-center rounded-xs px-space-xs text-label text-on-sky underline decoration-on-sky/75 underline-offset-4 transition-colors duration-150 ease-clearday hover:decoration-on-sky active:text-on-sky-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-sky sm:justify-start lg:justify-end"
            >
              Pelajari selengkapnya
              <span className="sr-only"> tentang MIPA Mendengar</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
