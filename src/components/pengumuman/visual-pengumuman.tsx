"use client";

import Image from "next/image";
import { useState } from "react";

export type VarianVisualPengumuman = "utama" | "kartu" | "detail";

interface VisualPengumumanProps {
  gambarUrl: string | null;
  judul: string;
  varian: VarianVisualPengumuman;
  prioritas?: boolean;
}

const KONFIGURASI_VISUAL: Record<
  VarianVisualPengumuman,
  {
    wadah: string;
    width: number;
    height: number;
    sizes: string;
    gambarKelas: string;
    medaliKelas: string;
    ikonKelas: string;
  }
> = {
  utama: {
    wadah:
      "relative aspect-[16/10] w-full overflow-hidden bg-surface-tray lg:aspect-auto lg:h-full lg:min-h-[340px]",
    width: 1200,
    height: 750,
    sizes: "(max-width: 1023px) 94vw, 660px",
    gambarKelas:
      "h-full w-full object-cover transition-transform duration-500 ease-clearday group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
    medaliKelas: "h-16 w-16",
    ikonKelas: "h-8 w-8",
  },
  kartu: {
    wadah: "relative aspect-[16/10] w-full overflow-hidden bg-surface-tray",
    width: 800,
    height: 500,
    sizes: "(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 380px",
    gambarKelas:
      "h-full w-full object-cover transition-transform duration-500 ease-clearday group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
    medaliKelas: "h-14 w-14",
    ikonKelas: "h-7 w-7",
  },
  detail: {
    wadah:
      "relative aspect-video w-full overflow-hidden rounded-[18px] border border-[#dce8fb] bg-surface-tray",
    width: 1200,
    height: 675,
    sizes: "(max-width: 767px) 94vw, 760px",
    gambarKelas: "h-full w-full object-cover",
    medaliKelas: "h-16 w-16",
    ikonKelas: "h-8 w-8",
  },
};

export function VisualPengumuman({
  gambarUrl,
  judul,
  varian,
  prioritas = false,
}: VisualPengumumanProps) {
  const urlBersih = gambarUrl?.trim() ?? "";
  const [urlGagal, setUrlGagal] = useState<string | null>(null);
  const cfg = KONFIGURASI_VISUAL[varian];
  const tampilFoto = Boolean(urlBersih && urlGagal !== urlBersih);

  if (tampilFoto) {
    return (
      <div className={cfg.wadah}>
        <Image
          src={urlBersih}
          alt={judul}
          width={cfg.width}
          height={cfg.height}
          sizes={cfg.sizes}
          loading={prioritas ? "eager" : "lazy"}
          fetchPriority={prioritas ? "high" : undefined}
          onError={() => setUrlGagal(urlBersih)}
          className={cfg.gambarKelas}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${cfg.wadah} flex items-center justify-center bg-[linear-gradient(145deg,#dcebfd_0%,#eef6ff_58%,#f8fbff_100%)]`}
    >
      <svg
        viewBox="0 0 360 220"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full text-primary/14"
      >
        <path
          d="M28 52h132M28 76h92M28 164h164M28 188h118"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="216"
          y="36"
          width="116"
          height="148"
          rx="14"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M238 68h72M238 92h54M238 116h72M238 140h46"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <span
        className={`relative z-10 inline-flex items-center justify-center rounded-full bg-white text-[#0e3a9c] shadow-[0_12px_28px_-10px_rgba(18,52,120,0.2)] ring-4 ring-white/60 ${cfg.medaliKelas}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cfg.ikonKelas}
        >
          <path d="M5 4.5h11.5a1.5 1.5 0 0 1 1.5 1.5v12a2 2 0 0 0 2 2H6.5A2.5 2.5 0 0 1 4 17.5V5.5a1 1 0 0 1 1-1Z" />
          <path d="M18 8.5h1.5A1.5 1.5 0 0 1 21 10v8a2 2 0 0 1-2 2" />
          <path d="M7.75 9h6.5M7.75 12.5h6.5M7.75 16h4" />
        </svg>
      </span>
    </div>
  );
}
