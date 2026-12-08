import type { Metadata } from "next";
import { Hero } from "@/components/beranda/hero";
import { InformasiTerbaru } from "@/components/beranda/informasi-terbaru";
import { IntroBeranda } from "@/components/beranda/intro-beranda";
import { MipaMendengar } from "@/components/beranda/mipa-mendengar";
import { PimpinanParlemen } from "@/components/beranda/pimpinan-parlemen";

export const metadata: Metadata = {
  title: "DPM FMIPA | Dewan Perwakilan Mahasiswa FMIPA",
  description:
    "Portal informasi resmi Dewan Perwakilan Mahasiswa FMIPA mengenai kepengurusan, produk hukum, pengumuman terbaru, dan saluran aspirasi mahasiswa.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPM FMIPA",
    title: "DPM FMIPA | Dewan Perwakilan Mahasiswa FMIPA",
    description:
      "Portal informasi resmi Dewan Perwakilan Mahasiswa FMIPA mengenai kepengurusan, produk hukum, pengumuman terbaru, dan saluran aspirasi mahasiswa.",
    url: "/",
  },
};

export default function HomePage() {
  return (
    <IntroBeranda>
      <Hero />
      <div className="relative overflow-x-clip bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[42%] z-0 h-[560px] bg-[radial-gradient(ellipse_at_center,rgba(220,235,253,0.48)_0%,rgba(252,252,254,0)_72%)]"
        />
        <div className="relative z-10">
          <PimpinanParlemen />
          <InformasiTerbaru />
          <MipaMendengar />
        </div>
      </div>
    </IntroBeranda>
  );
}
