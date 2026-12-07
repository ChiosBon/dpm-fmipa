"use client";

import Image from "next/image";
import { useState } from "react";

export type UkuranFotoAnggota = "kecil" | "standar" | "besar";

interface FotoAnggotaProps {
  fotoUrl: string | null;
  nama: string;
  jabatan: string;
  ukuran?: UkuranFotoAnggota;
}

const DIMENSI_FOTO: Record<
  UkuranFotoAnggota,
  {
    width: number;
    height: number;
    sizes: string;
    ikon: string;
    padPlaceholder: string;
  }
> = {
  kecil: {
    width: 96,
    height: 120,
    sizes: "56px",
    ikon: "h-5 w-5",
    padPlaceholder: "p-2",
  },
  standar: {
    width: 400,
    height: 500,
    sizes: "(max-width: 767px) 45vw, (max-width: 1023px) 30vw, 260px",
    ikon: "h-12 w-12 sm:h-14 sm:w-14",
    padPlaceholder: "p-4",
  },
  besar: {
    width: 480,
    height: 600,
    sizes: "(max-width: 767px) 85vw, (max-width: 1023px) 42vw, 360px",
    ikon: "h-16 w-16 sm:h-20 sm:w-20",
    padPlaceholder: "p-4",
  },
};

export function FotoAnggota({
  fotoUrl,
  nama,
  jabatan,
  ukuran = "standar",
}: FotoAnggotaProps) {
  const urlBersih = fotoUrl?.trim() ?? "";
  const [urlGagal, setUrlGagal] = useState<string | null>(null);
  const konfigurasi = DIMENSI_FOTO[ukuran];

  if (urlBersih && urlGagal !== urlBersih) {
    return (
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-hairline bg-surface-tray">
        <Image
          src={urlBersih}
          alt={`Foto ${nama}, ${jabatan}`}
          width={konfigurasi.width}
          height={konfigurasi.height}
          sizes={konfigurasi.sizes}
          onError={() => setUrlGagal(urlBersih)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex aspect-[4/5] w-full items-center justify-center rounded-md border border-hairline bg-tint"
    >
      <span
        className={`inline-flex items-center justify-center rounded-pill bg-surface-card/75 text-primary ring-1 ring-hairline ${konfigurasi.padPlaceholder}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={konfigurasi.ikon}
        >
          <circle cx="12" cy="8.5" r="3.75" />
          <path d="M5.25 19.25a6.75 6.75 0 0 1 13.5 0" />
        </svg>
      </span>
    </div>
  );
}
