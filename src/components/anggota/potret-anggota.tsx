"use client";

import Image from "next/image";
import { useState } from "react";

export type VarianPotretAnggota =
  | "pimpinan-utama"
  | "pimpinan"
  | "komisi-ketua"
  | "komisi-anggota";

interface PotretAnggotaProps {
  fotoUrl: string | null;
  nama: string;
  jabatan: string;
  varian: VarianPotretAnggota;
}

function ambilInisial(nama: string): string {
  const bagian = nama
    .trim()
    .split(/\s+/)
    .filter((kata) => kata.length > 0);
  if (bagian.length === 0) {
    return "DP";
  }
  if (bagian.length === 1) {
    return bagian[0].slice(0, 2).toUpperCase();
  }
  return `${bagian[0][0] ?? ""}${bagian[1][0] ?? ""}`.toUpperCase();
}

export function PotretAnggota({
  fotoUrl,
  nama,
  jabatan,
  varian,
}: PotretAnggotaProps) {
  const urlBersih = fotoUrl?.trim() ?? "";
  const [urlGagal, setUrlGagal] = useState<string | null>(null);
  const tampilFoto = Boolean(urlBersih && urlGagal !== urlBersih);
  const inisial = ambilInisial(nama);

  if (varian === "pimpinan-utama" || varian === "pimpinan") {
    const adalahUtama = varian === "pimpinan-utama";

    return (
      <div
        className={`relative aspect-[4/4.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[18px] ${
          adalahUtama
            ? "bg-[linear-gradient(160deg,#1552c8_0%,#1b63d6_58%,#dcebfd_100%)] ring-1 ring-inset ring-white/35"
            : "bg-[linear-gradient(180deg,#dcebfd_0%,#eef6ff_62%,#f8fbff_100%)] ring-1 ring-inset ring-primary/15"
        }`}
      >
        {tampilFoto ? (
          <Image
            src={urlBersih}
            alt={`Foto ${nama}, ${jabatan}`}
            width={480}
            height={576}
            sizes="(max-width: 767px) 82vw, (max-width: 1023px) 42vw, 320px"
            loading={adalahUtama ? "eager" : undefined}
            fetchPriority={adalahUtama ? "high" : undefined}
            onError={() => setUrlGagal(urlBersih)}
            className="h-full w-full object-cover object-top transition-transform duration-300 ease-clearday group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative flex h-full w-full items-center justify-center"
          >
            <svg
              viewBox="0 0 240 288"
              fill="none"
              className={`pointer-events-none absolute inset-0 h-full w-full ${
                adalahUtama ? "text-white/24" : "text-primary/14"
              }`}
            >
              <path
                d="M22 288V122C22 64 66 20 120 20C174 20 218 64 218 122V288"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M36 288C54 234 86 210 120 210C154 210 186 234 204 288"
                fill="currentColor"
                fillOpacity={adalahUtama ? "0.14" : "0.18"}
              />
            </svg>

            <span className="relative z-10 inline-flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-[0_12px_28px_-10px_rgba(18,52,120,0.22)] ring-4 ring-white/40">
              <span className="font-heading text-[24px] font-semibold tracking-[-0.02em] text-[#0e3a9c]">
                {inisial}
              </span>
            </span>
          </div>
        )}
      </div>
    );
  }

  const adalahKetua = varian === "komisi-ketua";

  return (
    <div className={adalahKetua ? "pr-[5px] pb-[5px]" : undefined}>
      <div className="relative">
        {adalahKetua && (
          <span
            aria-hidden="true"
            className="bingkai-jajar-genjang pointer-events-none absolute inset-0 translate-x-[5px] translate-y-[5px] bg-[linear-gradient(155deg,#1552c8_0%,#1257e3_100%)]"
          />
        )}

        <div
          className={`bingkai-jajar-genjang relative aspect-[4/4.6] w-full overflow-hidden ${
            adalahKetua
              ? "bg-[linear-gradient(155deg,#1552c8_0%,#1b63d6_56%,#4a90ea_100%)]"
              : "bg-[linear-gradient(155deg,#d6ecff_0%,#c6e4ff_52%,#e9f5ff_100%)]"
          }`}
        >
          {tampilFoto ? (
            <Image
              src={urlBersih}
              alt={`Foto ${nama}, ${jabatan}`}
              width={400}
              height={460}
              sizes="(max-width: 639px) 84vw, (max-width: 1023px) 44vw, 260px"
              onError={() => setUrlGagal(urlBersih)}
              className="h-full w-full object-cover object-top transition-transform duration-300 ease-clearday group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div
              aria-hidden="true"
              className="relative flex h-full w-full items-center justify-center"
            >
              <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.44)_0%,transparent_55%)]" />

              <svg
                viewBox="0 0 220 253"
                fill="none"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full ${
                  adalahKetua ? "text-white/22" : "text-primary/14"
                }`}
              >
                <path
                  d="M28 253C46 196 80 172 110 172C140 172 174 196 192 253"
                  fill="currentColor"
                />
              </svg>

              <span className="relative z-10 inline-flex h-[68px] w-[68px] items-center justify-center rounded-full bg-white/95 shadow-[0_10px_22px_-10px_rgba(18,52,120,0.2)] ring-4 ring-white/35">
                <span
                  className={`font-heading text-[20px] font-semibold tracking-[-0.02em] ${
                    adalahKetua ? "text-primary" : "text-[#0e3a9c]"
                  }`}
                >
                  {inisial}
                </span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
