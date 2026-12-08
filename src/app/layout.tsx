import type { Metadata, Viewport } from "next";
import { Figtree, Inter } from "next/font/google";
import { URL_SITUS } from "@/lib/situs";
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

export const viewport: Viewport = {
  themeColor: "#1552c8",
};

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITUS),
  title: "DPM FMIPA",
  description:
    "Website resmi Dewan Perwakilan Mahasiswa Fakultas Matematika dan Ilmu Pengetahuan Alam.",
  twitter: {
    card: "summary",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${figtree.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-surface font-sans text-on-surface">
        {children}
      </body>
    </html>
  );
}
