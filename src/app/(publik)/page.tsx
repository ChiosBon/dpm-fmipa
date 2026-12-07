import type { Metadata } from "next";
import { Hero } from "@/components/beranda/hero";
import { InformasiTerbaru } from "@/components/beranda/informasi-terbaru";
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
    <>
      <Hero />
      <PimpinanParlemen />
      <InformasiTerbaru />
      <MipaMendengar />
    </>
  );
}
