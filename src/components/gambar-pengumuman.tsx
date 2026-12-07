"use client";

import Image from "next/image";
import { useState } from "react";

export type UkuranGambarPengumuman = "kartu" | "detail";

interface GambarPengumumanProps {
  gambarUrl: string | null;
  judul: string;
  ukuran?: UkuranGambarPengumuman;
  prioritas?: boolean;
}

const KONFIGURASI_GAMBAR: Record<
  UkuranGambarPengumuman,
  {
    width: number;
    height: number;
    sizes: string;
    radius: string;
    ikon: string;
  }
> = {
  kartu: {
    width: 800,
    height: 450,
    sizes: "(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 370px",
    radius: "rounded-md",
    ikon: "h-7 w-7",
  },
  detail: {
    width: 1200,
    height: 675,
    sizes: "(max-width: 767px) 94vw, 800px",
    radius: "rounded-lg",
    ikon: "h-9 w-9",
  },
};

export function GambarPengumuman({
  gambarUrl,
  judul,
  ukuran = "kartu",
  prioritas = false,
}: GambarPengumumanProps) {
  const urlBersih = gambarUrl?.trim() ?? "";
  const [urlGagal, setUrlGagal] = useState<string | null>(null);
  const cfg = KONFIGURASI_GAMBAR[ukuran];

  if (urlBersih && urlGagal !== urlBersih) {
    return (
      <div
        className={`relative aspect-video w-full overflow-hidden border border-hairline bg-surface-tray ${cfg.radius}`}
      >
        <Image
          src={urlBersih}
          alt={judul}
          width={cfg.width}
          height={cfg.height}
          sizes={cfg.sizes}
          priority={prioritas}
          onError={() => setUrlGagal(urlBersih)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex aspect-video w-full items-center justify-center border border-hairline bg-tint ${cfg.radius}`}
    >
      <span className="inline-flex items-center justify-center rounded-pill bg-surface-card/75 p-3.5 text-primary ring-1 ring-hairline">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cfg.ikon}
        >
          <path d="M7 3.75h7.5L19.25 8.5v11.75a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1Z" />
          <path d="M14.25 3.75V8.5H19" />
          <path d="M9.25 12.25h5.5M9.25 15.75h5.5M9.25 8.75h2.5" />
        </svg>
      </span>
    </div>
  );
}
