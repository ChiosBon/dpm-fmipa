import type { Metadata } from "next";
import { UngkapGulir } from "@/components/beranda/ungkap-gulir";
import { FormulirAspirasi } from "@/components/mipa-mendengar/formulir-aspirasi";
import { KONTEN_MIPA_MENDENGAR } from "@/content/mipa-mendengar";
import { ambilTautanFormAspirasi } from "@/lib/situs";

export const metadata: Metadata = {
  title: "MIPA Mendengar | DPM FMIPA",
  description:
    "Ruang Aspirasi Mahasiswa bagi HIMA dan UKM di lingkungan FMIPA Universitas Tanjungpura untuk menyampaikan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
  alternates: {
    canonical: "/mipa-mendengar",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "MIPA Mendengar | DPM FMIPA",
    description:
      "Ruang Aspirasi Mahasiswa bagi HIMA dan UKM di lingkungan FMIPA Universitas Tanjungpura untuk menyampaikan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
    url: "/mipa-mendengar",
  },
};

export default function MipaMendengarPage() {
  const tautanCadanganGform = ambilTautanFormAspirasi();

  return (
    <>
      {/* Kepala halaman Clearday terang dengan motif gelombang suara dan balon aspirasi */}
      <section
        aria-labelledby="judul-mipa-mendengar-halaman"
        className="clearday-sky-panel relative -mt-[76px] overflow-hidden pt-[112px] pb-[96px] text-on-sky md:-mt-[94px] md:pt-[136px] md:pb-[124px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.42)_0%,rgba(191,224,255,0)_72%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 360 280"
          fill="none"
          className="pointer-events-none absolute -top-10 -right-12 h-[230px] w-[290px] text-white/14 md:h-[280px] md:w-[340px]"
        >
          <path
            d="M276 138a76 76 0 0 1-114 66l-40 14 14-40a76 76 0 1 1 140-40Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <circle
            cx="200"
            cy="138"
            r="112"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="5 7"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute bottom-6 -left-10 hidden h-[200px] w-[200px] text-white/14 md:block"
        >
          <path
            d="M46 120c20-34 48-52 84-52M46 120c20 34 48 52 84 52M82 120c14-20 32-30 56-30M82 120c14 20 32 30 56 30"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="152" cy="120" r="14" stroke="currentColor" strokeWidth="1.35" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-container flex-col items-center px-space-base text-center sm:px-space-lg md:px-space-xl">
          <p className="text-[13.5px] font-medium text-on-sky-variant">
            Kanal Aspirasi Resmi DPM FMIPA
          </p>

          <h1
            id="judul-mipa-mendengar-halaman"
            className="mt-2.5 max-w-[760px] font-heading text-display text-on-sky"
          >
            MIPA Mendengar
          </h1>

          <p className="mt-3.5 max-w-[600px] text-body-lg text-on-sky-variant">
            {KONTEN_MIPA_MENDENGAR.pengantar}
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

      {/* Ruang kerja 2 kolom sejajar container 1200px: pengantar sticky kiri + formulir 3 langkah kanan */}
      <div className="mx-auto w-full max-w-container px-space-base pb-space-xxxl sm:px-space-lg md:px-space-xl lg:pb-space-section">
        <div className="relative z-20 -mt-10 grid grid-cols-1 items-start gap-space-lg md:-mt-12 lg:grid-cols-12 lg:gap-space-xl">
          <aside
            aria-labelledby="judul-ruang-aspirasi"
            className="min-w-0 lg:sticky lg:top-28 lg:col-span-4"
          >
            <div className="rounded-[28px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md">
              <div className="rounded-[22px] border border-[#dce8fb] bg-surface-card p-6 sm:p-7">
                <span className="inline-flex items-center rounded-pill bg-tint px-3.5 py-1 text-[12px] font-semibold text-[#0e3a9c]">
                  HIMA &amp; UKM FMIPA UNTAN
                </span>

                <h2
                  id="judul-ruang-aspirasi"
                  className="mt-3.5 font-heading text-[24px] leading-[1.22] font-semibold tracking-[-0.02em] text-on-surface"
                >
                  {KONTEN_MIPA_MENDENGAR.ruangAspirasi.judul}
                </h2>

                <span
                  aria-hidden="true"
                  className="mt-3.5 block h-[3px] w-11 rounded-full bg-primary"
                />

                <div className="mt-4 space-y-3 text-[14.5px] leading-[1.68] text-[#475569]">
                  {KONTEN_MIPA_MENDENGAR.ruangAspirasi.paragraf.map(
                    (paragraf, indeks) => (
                      <p key={indeks}>{paragraf}</p>
                    ),
                  )}
                </div>

                <blockquote className="mt-5 rounded-[14px] border-l-[3px] border-primary bg-[#eef5ff] px-4 py-3.5 text-[14px] leading-[1.58] font-medium text-[#0e3a9c]">
                  {KONTEN_MIPA_MENDENGAR.ruangAspirasi.kutipan}
                </blockquote>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
                  {KONTEN_MIPA_MENDENGAR.daftarJenis.map((item) => (
                    <span
                      key={item.id}
                      className="inline-flex items-center rounded-pill bg-surface-tray px-3 py-1 text-[12.5px] font-medium text-[#334155]"
                    >
                      {item.nama}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <section
            id="formulir-aspirasi"
            aria-label="Formulir Ruang Aspirasi Mahasiswa"
            className="min-w-0 scroll-mt-24 lg:col-span-8 md:scroll-mt-28"
          >
            <UngkapGulir>
              <FormulirAspirasi tautanCadanganGform={tautanCadanganGform} />
            </UngkapGulir>
          </section>
        </div>
      </div>
    </>
  );
}
