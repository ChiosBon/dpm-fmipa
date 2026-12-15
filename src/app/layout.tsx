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

// Tandai <html> secara sinkron sebelum paint pertama di "/" agar Beranda tidak sempat berkedip sebelum intro.
const SKRIP_PRA_INTRO = `(function(){try{var d=document.documentElement;if(location.pathname==="/"&&!location.hash&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.introBeranda="siap";window.setTimeout(function(){if(d.dataset.introBeranda==="siap"){delete d.dataset.introBeranda;}},2500);}}catch(e){}})();`;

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
      suppressHydrationWarning
      className={`${figtree.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-surface font-sans text-on-surface">
        <script dangerouslySetInnerHTML={{ __html: SKRIP_PRA_INTRO }} />
        {children}
      </body>
    </html>
  );
}
