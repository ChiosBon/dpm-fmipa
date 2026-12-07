import type { Metadata } from "next";
import { JudulHalaman } from "@/components/judul-halaman";
import { TombolFormAspirasi } from "@/components/tombol-form-aspirasi";
import {
  KONTEN_MIPA_MENDENGAR,
  type JenisMasukanId,
} from "@/content/mipa-mendengar";

export const metadata: Metadata = {
  title: "MIPA Mendengar | DPM FMIPA",
  description:
    "Saluran bagi mahasiswa FMIPA untuk menyampaikan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
  alternates: {
    canonical: "/mipa-mendengar",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "MIPA Mendengar | DPM FMIPA",
    description:
      "Saluran bagi mahasiswa FMIPA untuk menyampaikan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
    url: "/mipa-mendengar",
  },
};

function IkonJenisMasukan({ id }: { id: JenisMasukanId }) {
  if (id === "aspirasi") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.53L4 19.5l1.47-4.53A7.5 7.5 0 1 1 20 11.5Z" />
      </svg>
    );
  }

  if (id === "kritik") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.75a2.12 2.12 0 1 1 3 3L7.25 19l-4 1 1-4L16.5 3.75Z" />
      </svg>
    );
  }

  if (id === "saran") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18h6" />
        <path d="M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.75 10.68c.63.52 1 1.29 1.07 2.1l.05.47h5.26l.05-.47c.07-.81.44-1.58 1.07-2.1A6 6 0 0 0 12 3Z" />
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
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export default function MipaMendengarPage() {
  return (
    <>
      <JudulHalaman
        judulAwal="MIPA"
        judulAksen="Mendengar"
        pengantar={KONTEN_MIPA_MENDENGAR.pengantar}
      />

      <div className="mx-auto w-full max-w-container px-space-base sm:px-space-lg md:px-space-xl">
        <section
          aria-labelledby="judul-tentang-mipa-mendengar"
          className="border-b border-hairline py-space-xl md:py-space-xxl"
        >
          <div className="flex flex-col gap-space-base md:gap-space-lg lg:grid lg:grid-cols-12 lg:items-start lg:gap-space-xl">
            <h2
              id="judul-tentang-mipa-mendengar"
              className="font-heading text-title text-on-surface lg:col-span-4"
            >
              {KONTEN_MIPA_MENDENGAR.judulTentang}
            </h2>
            <div className="min-w-0 max-w-[68ch] space-y-space-base lg:col-span-8">
              {KONTEN_MIPA_MENDENGAR.paragrafTentang.map((paragraf, indeks) => (
                <p
                  key={indeks}
                  className="text-body leading-[1.65] text-on-surface"
                >
                  {paragraf}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="judul-jenis-masukan"
          className="border-b border-hairline py-space-xl md:py-space-xxl"
        >
          <h2
            id="judul-jenis-masukan"
            className="font-heading text-title text-on-surface"
          >
            {KONTEN_MIPA_MENDENGAR.judulJenis}
          </h2>

          <ul
            role="list"
            className="mt-space-lg grid list-none grid-cols-1 gap-space-base sm:grid-cols-2 lg:grid-cols-4"
          >
            {KONTEN_MIPA_MENDENGAR.daftarJenis.map((item) => (
              <li key={item.id} className="min-w-0">
                <article className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-space-lg">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-tint text-primary"
                  >
                    <IkonJenisMasukan id={item.id} />
                  </span>
                  <h3 className="mt-space-base font-heading text-title-sm text-on-surface">
                    {item.nama}
                  </h3>
                  <p className="mt-space-sm text-body text-on-surface-variant">
                    {item.keterangan}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="judul-formulir-aspirasi"
          className="py-space-xl pb-space-xxxl md:py-space-xxl lg:pb-space-section"
        >
          <div className="rounded-xl bg-surface-tray p-2">
            <div className="flex flex-col items-start gap-space-lg rounded-lg border border-hairline bg-surface-card px-space-base py-space-xl sm:px-space-xl sm:py-space-xxl lg:flex-row lg:items-center lg:justify-between lg:gap-space-xxl">
              <div className="max-w-[54ch]">
                <h2
                  id="judul-formulir-aspirasi"
                  className="font-heading text-title text-on-surface"
                >
                  {KONTEN_MIPA_MENDENGAR.judulAjakan}
                </h2>
                <p className="mt-space-sm text-body text-on-surface-variant">
                  {KONTEN_MIPA_MENDENGAR.keteranganAjakan}
                </p>
              </div>

              <div className="w-full shrink-0 sm:w-auto">
                <TombolFormAspirasi varian="biasa" ukuran="besar" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
