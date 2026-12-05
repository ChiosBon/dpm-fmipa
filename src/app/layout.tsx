import type { Metadata } from "next";
import { Figtree, Inter } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DPM FMIPA",
  description:
    "Website resmi Dewan Perwakilan Mahasiswa Fakultas Matematika dan Ilmu Pengetahuan Alam.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${figtree.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-surface font-sans text-on-surface">
        <Header />
        <main id="konten" tabIndex={-1} className="flex-1 pt-[76px] md:pt-[94px]">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
