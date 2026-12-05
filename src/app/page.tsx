import type { Metadata } from "next";
import { Hero } from "@/components/beranda/hero";

export const metadata: Metadata = {
  title: "DPM FMIPA | Dewan Perwakilan Mahasiswa FMIPA",
  description:
    "Portal informasi resmi Dewan Perwakilan Mahasiswa FMIPA mengenai kepengurusan, produk hukum, pengumuman terbaru, dan saluran aspirasi mahasiswa.",
};

export default function HomePage() {
  return <Hero />;
}
