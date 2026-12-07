import type { Metadata } from "next";
import { JudulHalaman } from "@/components/judul-halaman";
import { BagianTentang } from "@/components/tentang/bagian-tentang";
import { KONTEN_TENTANG } from "@/content/tentang";

export const metadata: Metadata = {
  title: "Tentang | DPM FMIPA",
  description:
    "Profil singkat, sejarah, visi dan misi, serta tugas dan fungsi Dewan Perwakilan Mahasiswa FMIPA.",
  alternates: {
    canonical: "/tentang",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "Tentang | DPM FMIPA",
    description:
      "Profil singkat, sejarah, visi dan misi, serta tugas dan fungsi Dewan Perwakilan Mahasiswa FMIPA.",
    url: "/tentang",
  },
};

export default function TentangPage() {
  return (
    <>
      <JudulHalaman
        judulAwal="Tentang"
        judulAksen={"DPM\u00A0FMIPA"}
        pengantar={KONTEN_TENTANG.pengantar}
      />

      <div className="mx-auto w-full max-w-container px-space-base sm:px-space-lg md:px-space-xl">
        <BagianTentang id="profil" judul="Profil">
          <div className="space-y-space-base">
            {KONTEN_TENTANG.profil.map((paragraf, indeks) => (
              <p
                key={indeks}
                className="text-body leading-[1.65] text-on-surface"
              >
                {paragraf}
              </p>
            ))}
          </div>
        </BagianTentang>

        <BagianTentang id="sejarah" judul="Sejarah">
          <div className="space-y-space-base">
            {KONTEN_TENTANG.sejarah.map((paragraf, indeks) => (
              <p
                key={indeks}
                className="text-body leading-[1.65] text-on-surface"
              >
                {paragraf}
              </p>
            ))}
          </div>
        </BagianTentang>

        <BagianTentang id="visi-misi" judul="Visi dan Misi">
          <div className="space-y-space-xl">
            <div className="rounded-lg border border-primary/15 bg-tint p-space-lg sm:p-space-xl">
              <h3 className="font-sans text-label font-semibold text-primary">
                Visi
              </h3>
              <blockquote className="mt-space-sm font-heading text-title leading-[1.35] text-on-surface">
                {KONTEN_TENTANG.visi}
              </blockquote>
            </div>

            <div>
              <h3 className="font-heading text-title-sm text-on-surface">
                Misi
              </h3>
              <ol
                role="list"
                className="mt-space-base list-none space-y-space-base"
              >
                {KONTEN_TENTANG.misi.map((butir, indeks) => (
                  <li
                    key={indeks}
                    className="flex items-start gap-space-md sm:gap-space-base"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-tint font-sans text-label font-semibold tabular-nums lining-nums text-primary sm:h-9 sm:w-9"
                    >
                      {indeks + 1}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5 text-body leading-[1.6] text-on-surface">
                      {butir}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </BagianTentang>

        <BagianTentang id="tugas-fungsi" judul="Tugas dan Fungsi">
          <div className="rounded-xl bg-surface-tray p-2">
            <div className="rounded-lg border border-hairline bg-surface-card">
              <ul role="list" className="list-none divide-y divide-hairline">
                {KONTEN_TENTANG.tugasFungsi.map((butir, indeks) => (
                  <li
                    key={indeks}
                    className="flex items-start gap-space-md px-space-base py-space-base sm:gap-space-base sm:px-space-lg sm:py-space-lg"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-tint"
                    >
                      <span className="h-2 w-2 rounded-pill bg-primary" />
                    </span>
                    <span className="min-w-0 flex-1 text-body leading-[1.6] text-on-surface">
                      {butir}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </BagianTentang>
      </div>
    </>
  );
}
