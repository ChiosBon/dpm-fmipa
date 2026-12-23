import type { Metadata } from "next";
import { UngkapGulir } from "@/components/beranda/ungkap-gulir";
import { LogoDpm } from "@/components/logo-dpm";
import { KONTEN_TENTANG } from "@/content/tentang";

export const metadata: Metadata = {
  title: "Tentang | DPM FMIPA",
  description:
    "Apa itu DPM, filosofi Parlemen Regenerasi, serta visi dan misi Dewan Perwakilan Mahasiswa FMIPA.",
  alternates: {
    canonical: "/tentang",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "Tentang | DPM FMIPA",
    description:
      "Apa itu DPM, filosofi Parlemen Regenerasi, serta visi dan misi Dewan Perwakilan Mahasiswa FMIPA.",
    url: "/tentang",
  },
};

export default function TentangPage() {
  return (
    <>
      {/* Kepala halaman Clearday terang dengan lengkung bawah */}
      <section
        aria-labelledby="judul-tentang"
        className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[112px] pb-[112px] text-on-sky md:-mt-[94px] md:pt-[136px] md:pb-[152px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.42)_0%,rgba(191,224,255,0)_72%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          fill="none"
          className="pointer-events-none absolute -top-24 -right-24 h-[320px] w-[320px] text-white/12 md:h-[420px] md:w-[420px]"
        >
          <circle cx="210" cy="210" r="92" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="210" cy="210" r="144" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="210" cy="210" r="196" stroke="currentColor" strokeWidth="1.25" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-base text-center sm:px-space-lg md:px-space-xl">
          <p className="text-[13.5px] font-medium text-on-sky-variant">
            Dewan Perwakilan Mahasiswa FMIPA
          </p>

          <h1
            id="judul-tentang"
            className="mt-2.5 max-w-[760px] font-heading text-display text-on-sky"
          >
            Tentang DPM FMIPA
          </h1>

          <p className="mt-3.5 max-w-[560px] text-body-lg text-on-sky-variant">
            {KONTEN_TENTANG.pengantar}
          </p>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 84"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-[36px] w-full fill-surface md:h-[58px] lg:h-[72px]"
        >
          <path d="M0 0 Q720 168 1440 0 L1440 84 L0 84 Z" />
        </svg>
      </section>

      <div className="mx-auto w-full max-w-container px-space-base pb-space-xxl sm:px-space-lg md:px-space-xl md:pb-space-xxxl lg:pb-[96px]">
        {/* Bagian 1: Apa Itu DPM menyatu dengan lengkung langit Clearday */}
        <section
          id="apa-itu-dpm"
          aria-labelledby="judul-apa-itu-dpm"
          className="relative z-20 -mt-16 scroll-mt-24 md:-mt-24 md:scroll-mt-28"
        >
          <div className="rounded-[28px] bg-white/38 p-2 shadow-float ring-1 ring-white/55 backdrop-blur-md">
            <div className="overflow-hidden rounded-[22px] border border-[#dce8fb] bg-surface-card md:grid md:grid-cols-12 md:items-stretch">
              <div className="relative flex flex-col items-center justify-center overflow-hidden bg-[linear-gradient(155deg,#1552c8_0%,#1b63d6_100%)] px-6 py-9 text-center text-on-sky md:col-span-5 md:px-8 md:py-10">
                {/* Siluet garis arsitektur pilar parlemen yang halus di dasar panel */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 110"
                  fill="none"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full text-white/16"
                >
                  <path
                    d="M28 106H332M56 106V54M114 106V54M246 106V54M304 106V54M44 54H316M40 50L180 18L320 50"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <span
                  aria-hidden="true"
                  className="relative z-10 inline-flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white p-2 shadow-[0_14px_30px_-10px_rgba(9,24,62,0.36)] ring-4 ring-white/25"
                >
                  <LogoDpm ukuran="sedang" prioritas />
                </span>

                <p className="relative z-10 mt-4 font-heading text-[20px] font-semibold text-white">
                  DPM FMIPA
                </p>
                <p className="relative z-10 mt-1 text-[13px] font-medium text-on-sky-variant">
                  Lembaga Legislatif Mahasiswa
                </p>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7 lg:p-11">
                <h2
                  id="judul-apa-itu-dpm"
                  className="font-heading text-headline text-on-surface"
                >
                  Apa Itu{" "}
                  <span className="whitespace-nowrap text-primary">
                    DPM FMIPA
                  </span>
                </h2>

                <span
                  aria-hidden="true"
                  className="mt-4 block h-[3px] w-12 rounded-full bg-primary"
                />

                <div className="mt-space-lg space-y-space-base">
                  {KONTEN_TENTANG.apaItuDpm.map((paragraf, indeks) => (
                    <p
                      key={indeks}
                      className={
                        indeks === 0
                          ? "text-[17px] leading-[1.72] text-on-surface sm:text-[18px]"
                          : "text-body leading-[1.7] text-[#475569]"
                      }
                    >
                      {paragraf}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-space-xxl space-y-space-xxl md:mt-[84px] md:space-y-[84px] lg:mt-space-section lg:space-y-space-section">
          {/* Bagian 2: Filosofi Parlemen (Parlemen Regenerasi) */}
          <UngkapGulir>
            <section
              id="filosofi-parlemen"
              aria-labelledby="judul-filosofi-parlemen"
              className="scroll-mt-24 md:scroll-mt-28"
            >
            <div className="rounded-[28px] bg-surface-tray p-2">
              <div className="overflow-hidden rounded-[22px] border border-hairline bg-surface-card md:grid md:grid-cols-12 md:items-stretch">
                <div className="flex flex-col items-center justify-center border-b border-[#dce8fb] bg-[radial-gradient(circle_at_50%_46%,#ffffff_0%,#eef5ff_65%,#dcebfd_100%)] px-6 py-9 text-center md:order-2 md:col-span-5 md:border-b-0 md:border-l md:px-8 md:py-10">
                  <div className="relative flex h-[184px] w-[184px] items-center justify-center">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 220 220"
                      fill="none"
                      className="h-full w-full"
                    >
                      <circle
                        cx="110"
                        cy="110"
                        r="96"
                        stroke="#1257e3"
                        strokeOpacity="0.18"
                        strokeWidth="1.25"
                        strokeDasharray="4 6"
                      />
                      <path
                        d="M 52 52 A 82 82 0 0 1 168 52"
                        stroke="#1257e3"
                        strokeOpacity="0.78"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 162 46 L 170 54 L 159 56"
                        stroke="#1257e3"
                        strokeOpacity="0.82"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 188 92 A 82 82 0 0 1 124 190"
                        stroke="#1257e3"
                        strokeOpacity="0.56"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 132 186 L 122 191 L 126 180"
                        stroke="#1257e3"
                        strokeOpacity="0.6"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 96 190 A 82 82 0 0 1 32 92"
                        stroke="#1257e3"
                        strokeOpacity="0.56"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 30 101 L 32 90 L 40 97"
                        stroke="#1257e3"
                        strokeOpacity="0.6"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="110" cy="28" r="4.5" fill="#1257e3" />
                      <circle cx="181" cy="151" r="4" fill="#1257e3" fillOpacity="0.72" />
                      <circle cx="39" cy="151" r="4" fill="#1257e3" fillOpacity="0.72" />
                    </svg>

                    <div className="absolute flex h-[80px] w-[80px] items-center justify-center rounded-full border border-[#d6e6fc] bg-white p-1.5 shadow-[0_12px_28px_-12px_rgba(18,87,227,0.28)] ring-4 ring-white/80">
                      <LogoDpm ukuran="sedang" />
                    </div>
                  </div>

                  <p className="mt-4 font-heading text-[21px] font-semibold text-on-surface">
                    Parlemen{" "}
                    <span className="text-primary">
                      {KONTEN_TENTANG.filosofiParlemen.namaKabinet}
                    </span>
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#5a6475]">
                    Kabinet Periode Berjalan
                  </p>
                </div>

                <div className="flex flex-col justify-center p-6 sm:p-8 md:order-1 md:col-span-7 lg:p-11">
                  <div className="inline-flex h-8 w-fit items-center gap-2 rounded-pill bg-surface-tray pr-3.5 pl-1.5 text-label text-on-surface">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-5 w-5 items-center justify-center rounded-pill bg-primary text-on-primary"
                    >
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                      >
                        <circle cx="8" cy="8" r="5" />
                        <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                    <span>Filosofi Parlemen</span>
                  </div>

                  <h2
                    id="judul-filosofi-parlemen"
                    className="mt-space-base font-heading text-headline text-on-surface"
                  >
                    Parlemen{" "}
                    <span className="whitespace-nowrap text-primary">
                      {KONTEN_TENTANG.filosofiParlemen.namaKabinet}
                    </span>
                  </h2>

                  <p className="mt-space-base text-body leading-[1.74] text-on-surface">
                    {KONTEN_TENTANG.filosofiParlemen.deskripsi}
                  </p>

                  <p className="mt-space-md text-[14px] leading-[1.6] text-[#5a6475]">
                    {KONTEN_TENTANG.filosofiParlemen.catatan}
                  </p>
                </div>
              </div>
            </div>
            </section>
          </UngkapGulir>

          {/* Bagian 3: Visi */}
          <UngkapGulir delayMs={60}>
            <section
              id="visi"
              aria-labelledby="judul-visi"
              className="scroll-mt-24 md:scroll-mt-28"
            >
            <div className="rounded-[28px] bg-[#eaf2fe] p-2 sm:rounded-[32px]">
              <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(145deg,#1552c8_0%,#1b63d6_100%)] px-space-lg py-space-xxl text-center text-on-sky sm:rounded-[26px] sm:px-space-xl md:px-space-xxl md:py-[68px]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 380 380"
                  fill="none"
                  className="pointer-events-none absolute -top-20 -left-20 h-[280px] w-[280px] text-white/12 md:h-[360px] md:w-[360px]"
                >
                  <circle cx="190" cy="190" r="82" stroke="currentColor" strokeWidth="1.25" />
                  <circle cx="190" cy="190" r="132" stroke="currentColor" strokeWidth="1.25" />
                  <circle cx="190" cy="190" r="180" stroke="currentColor" strokeWidth="1.25" />
                </svg>

                <div className="relative z-10 mx-auto flex max-w-[760px] flex-col items-center">
                  <div className="inline-flex h-8 items-center gap-2 rounded-pill bg-sky-glass pr-3.5 pl-1.5 text-label text-on-sky">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-5 w-5 items-center justify-center rounded-pill bg-surface-card text-primary"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                      >
                        <circle cx="8" cy="8" r="5.5" />
                        <path d="M5.75 10.25L7.1 7.1L10.25 5.75L8.9 8.9L5.75 10.25Z" />
                      </svg>
                    </span>
                    <span>Visi</span>
                  </div>

                  <h2 id="judul-visi" className="sr-only">
                    Visi DPM FMIPA
                  </h2>

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 24"
                    fill="currentColor"
                    className="mt-5 h-7 w-7 text-white/25"
                  >
                    <path d="M12.8 0C6.4 2.4 2.4 7.6 2.4 14.4c0 5.1 3.3 8.8 7.5 8.8 3.6 0 6.3-2.6 6.3-6 0-3.3-2.4-5.7-5.6-5.7-.9 0-1.9.2-2.6.6.8-3.8 3.3-7.1 7.1-9.3L12.8 0Zm15.6 0C22 2.4 18 7.6 18 14.4c0 5.1 3.3 8.8 7.5 8.8 3.6 0 6.3-2.6 6.3-6 0-3.3-2.4-5.7-5.6-5.7-.9 0-1.9.2-2.6.6.8-3.8 3.3-7.1 7.1-9.3L28.4 0Z" />
                  </svg>

                  <blockquote className="mx-auto mt-3 max-w-[740px] font-heading text-[23px] leading-[1.34] font-medium tracking-[-0.02em] text-white sm:text-[29px] lg:text-[33px]">
                    {KONTEN_TENTANG.visi}
                  </blockquote>
                </div>
              </div>
            </div>
            </section>
          </UngkapGulir>

          {/* Bagian 4: Misi (nomor hanya di dalam kotak Misi) */}
          <section
            id="misi"
            aria-labelledby="judul-misi"
            className="scroll-mt-24 md:scroll-mt-28"
          >
            <UngkapGulir>
              <div className="text-center">
                <h2
                  id="judul-misi"
                  className="font-heading text-headline text-on-surface"
                >
                  Misi{" "}
                  <span className="whitespace-nowrap text-primary">
                    DPM FMIPA
                  </span>
                </h2>
                <span
                  aria-hidden="true"
                  className="mx-auto mt-3.5 block h-[3px] w-12 rounded-full bg-primary"
                />
              </div>
            </UngkapGulir>

            <ol
              role="list"
              className="mt-space-xl grid list-none grid-cols-1 gap-space-base sm:grid-cols-2 lg:gap-space-lg"
            >
              {KONTEN_TENTANG.misi.map((butir, indeks) => (
                <li key={indeks} className="h-full">
                  <UngkapGulir delayMs={indeks * 75} className="h-full">
                    <div className="h-full rounded-[22px] bg-surface-tray p-1.5 transition-transform duration-200 ease-clearday hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div className="flex h-full flex-col rounded-[16px] border border-hairline bg-surface-card bg-[linear-gradient(0deg,rgba(220,235,253,0.4)_0%,rgba(255,255,255,0)_48%)] p-5 sm:p-7">
                        <div className="flex items-center gap-3.5">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-tint font-heading text-[16px] font-semibold tabular-nums text-[#0e3a9c]">
                            {String(indeks + 1).padStart(2, "0")}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-px flex-1 bg-hairline"
                          />
                        </div>

                        <p className="mt-4 text-body leading-[1.68] text-on-surface">
                          {butir}
                        </p>
                      </div>
                    </div>
                  </UngkapGulir>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
