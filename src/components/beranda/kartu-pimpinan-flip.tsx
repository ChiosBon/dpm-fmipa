"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

export interface DataKartuPimpinan {
  id: string;
  kode: string;
  nama: string;
  jabatan: string;
  kelompok: "inti" | "komisi";
  unit: string;
  periode: string;
  ringkasan: string;
  fotoUrl: string | null;
}

interface DaftarPimpinanFlipProps {
  pimpinan: DataKartuPimpinan[];
}

const SUDUT_GANTUNG = [-1.8, 1.4, -1.2, 1.7, -1.5, 1.3, -1.6] as const;

function potongBaris(daftar: DataKartuPimpinan[], ukuranBaris: number) {
  const hasil: DataKartuPimpinan[][] = [];
  for (let i = 0; i < daftar.length; i += ukuranBaris) {
    hasil.push(daftar.slice(i, i + ukuranBaris));
  }
  return hasil;
}

function susunBarisDesktop(pimpinan: DataKartuPimpinan[]) {
  const pimpinanInti = pimpinan.filter((item) => item.kelompok === "inti");
  const ketuaKomisi = pimpinan.filter((item) => item.kelompok === "komisi");
  const kumpulanBaris = [
    ...potongBaris(pimpinanInti, 4),
    ...potongBaris(ketuaKomisi, 4),
  ];

  const hasil: Array<{ baris: DataKartuPimpinan[]; awalIndeks: number }> = [];
  let awalIndeks = 0;
  for (const baris of kumpulanBaris) {
    if (baris.length === 0) continue;
    hasil.push({ baris, awalIndeks });
    awalIndeks += baris.length;
  }
  return hasil;
}

function tinggiTaliDesktop(indeksDalamBaris: number, jumlahDalamBaris: number) {
  if (jumlahDalamBaris === 4) {
    return indeksDalamBaris === 0 || indeksDalamBaris === 3 ? 25 : 17;
  }
  if (jumlahDalamBaris === 3) {
    return indeksDalamBaris === 1 ? 15 : 19;
  }
  return 19;
}

function AvatarPlaceholder({ ukuran }: { ukuran: "besar" | "kecil" }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center bg-[linear-gradient(180deg,#eef4fd_0%,#dce7f9_100%)] text-[#64748b]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={ukuran === "besar" ? "h-12 w-12" : "h-5 w-5"}
      >
        <circle cx="12" cy="8.5" r="3.75" />
        <path d="M5.25 19.25a6.75 6.75 0 0 1 13.5 0" />
      </svg>
    </span>
  );
}

function PenjepitKertas() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-2.5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center"
    >
      <span className="h-1.5 w-3.5 rounded-t-full border border-b-0 border-[#94a3b8] bg-transparent" />
      <span className="h-2.5 w-7 rounded-[4px] border border-[#94a3b8] bg-[linear-gradient(180deg,#f8fafc_0%,#cbd5e1_62%,#94a3b8_100%)] shadow-[0_2px_4px_rgba(11,18,32,0.14)]" />
    </span>
  );
}

interface KartuPimpinanFlipProps {
  item: DataKartuPimpinan;
  sudut: number;
  panjangTaliAtas: number;
}

function KartuPimpinanFlip({
  item,
  sudut,
  panjangTaliAtas,
}: KartuPimpinanFlipProps) {
  const [terbalik, setTerbalik] = useState(false);
  const [urlGagal, setUrlGagal] = useState<string | null>(null);

  const tampilFoto = Boolean(item.fotoUrl && urlGagal !== item.fotoUrl);
  const gayaGantung = {
    "--sudut-gantung": `${sudut}deg`,
  } as CSSProperties;

  return (
    <article className="relative flex flex-col items-center">
      <h3 className="sr-only">
        {item.nama} ({item.jabatan})
      </h3>

      <span
        aria-hidden="true"
        style={{
          height: `${panjangTaliAtas}px`,
          top: `-${panjangTaliAtas}px`,
        }}
        className="pointer-events-none absolute left-1/2 z-0 w-[2px] -translate-x-1/2 bg-[#94a3b8]"
      />

      <button
        type="button"
        aria-pressed={terbalik}
        data-terbalik={terbalik ? "true" : "false"}
        aria-label={`${item.nama}, ${item.jabatan}. ${
          terbalik
            ? "Menampilkan sisi belakang kartu. Aktifkan untuk kembali ke sisi depan."
            : "Menampilkan sisi depan kartu. Aktifkan untuk membalik ke detail peran."
        }`}
        onClick={() => setTerbalik((prev) => !prev)}
        onMouseLeave={() => {
          if (
            typeof window !== "undefined" &&
            window.matchMedia("(hover: hover) and (pointer: fine)").matches
          ) {
            setTerbalik(false);
          }
        }}
        className="kartu-flip-panggung group relative block h-[372px] w-full cursor-pointer rounded-2xl bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:h-[384px] lg:h-[396px]"
      >
        <span
          aria-hidden="true"
          style={gayaGantung}
          className="kartu-flip-gantung relative block h-full w-full"
        >
          <PenjepitKertas />

          <span className="kartu-flip-badan block">
            {/* Sisi Depan */}
            <span className="kartu-flip-muka flex h-full w-full flex-col rounded-2xl border border-[#dbe4f0] bg-surface-card shadow-[0_14px_30px_-14px_rgba(11,18,32,0.14),0_4px_10px_-4px_rgba(11,18,32,0.06)]">
              <span className="flex flex-col items-center pt-2.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-10 rounded-pill border border-[#cbd5e1] bg-[#eef2f8]"
                />
              </span>

              <span className="flex items-center justify-between px-4 pt-2 pb-2">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-on-surface-variant uppercase">
                  DPM FMIPA
                </span>
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-on-surface-variant">
                  {item.kode}
                </span>
              </span>

              <span className="px-4">
                <span className="relative block h-[208px] w-full overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#eef2f8] sm:h-[218px] lg:h-[232px]">
                  {tampilFoto && item.fotoUrl ? (
                    <Image
                      src={item.fotoUrl}
                      alt={`Foto ${item.nama}, ${item.jabatan}`}
                      fill
                      sizes="(max-width: 639px) 280px, (max-width: 1023px) 260px, 260px"
                      className="object-cover object-center"
                      onError={() => setUrlGagal(item.fotoUrl)}
                    />
                  ) : (
                    <AvatarPlaceholder ukuran="besar" />
                  )}
                </span>
              </span>

              <span className="flex flex-1 flex-col justify-between px-4 pt-3 pb-3.5">
                <span>
                  <span className="block line-clamp-2 font-heading text-[16px] leading-[1.24] font-bold tracking-[-0.015em] text-on-surface">
                    {item.nama}
                  </span>
                  <span className="mt-0.5 block line-clamp-1 text-[13px] font-medium text-[#475569]">
                    {item.jabatan}
                  </span>
                </span>

                <span className="mt-auto flex items-center justify-between border-t border-[#eef2f8] pt-2">
                  <span className="text-[10px] font-semibold tracking-[0.12em] text-[#0e3a9c] uppercase">
                    Lihat profil
                  </span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="text-[#0e3a9c] transition-transform duration-200 ease-clearday group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  >
                    <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
                  </svg>
                </span>
              </span>
            </span>

            {/* Sisi Belakang */}
            <span className="kartu-flip-belakang flex h-full w-full flex-col rounded-2xl border border-[#b9d4fa] bg-[linear-gradient(160deg,#eef5ff_0%,#dcebfd_52%,#cfe3fc_100%)] shadow-[0_14px_30px_-14px_rgba(14,58,156,0.2),0_4px_10px_-4px_rgba(11,18,32,0.06)]">
              <span className="flex flex-col items-center pt-2.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-10 rounded-pill border border-[#93b8f3] bg-white/80"
                />
              </span>

              <span className="flex items-center gap-2.5 px-4 pt-3">
                <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white bg-white shadow-xs">
                  {tampilFoto && item.fotoUrl ? (
                    <Image
                      src={item.fotoUrl}
                      alt=""
                      fill
                      sizes="40px"
                      aria-hidden="true"
                      className="object-cover object-center"
                      onError={() => setUrlGagal(item.fotoUrl)}
                    />
                  ) : (
                    <AvatarPlaceholder ukuran="kecil" />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block line-clamp-1 font-heading text-[14px] leading-[1.25] font-bold text-on-surface">
                    {item.nama}
                  </span>
                  <span className="block line-clamp-1 text-[12px] font-semibold text-[#0e3a9c]">
                    {item.jabatan}
                  </span>
                </span>

                <span className="shrink-0 font-mono text-[11px] font-semibold text-[#475569]">
                  {item.kode}
                </span>
              </span>

              <span
                aria-hidden="true"
                className="mx-4 my-2.5 h-px bg-[#b8d2f8]/80"
              />

              <span className="flex-1 px-4">
                <span className="block text-[10px] font-semibold tracking-[0.12em] text-[#475569] uppercase">
                  Peran utama
                </span>
                <span className="mt-1.5 block line-clamp-5 text-[12.5px] leading-[1.52] text-[#334155]">
                  {item.ringkasan}
                </span>
              </span>

              <span
                aria-hidden="true"
                className="mx-4 my-2.5 h-px bg-[#b8d2f8]/80"
              />

              <span className="flex items-end justify-between gap-2 px-4 pb-3.5">
                <span className="grid min-w-0 flex-1 grid-cols-2 gap-x-2">
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold tracking-[0.1em] text-[#475569] uppercase">
                      Unit
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] font-semibold text-on-surface">
                      {item.unit}
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold tracking-[0.1em] text-[#475569] uppercase">
                      Periode
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] font-semibold text-on-surface">
                      {item.periode}
                    </span>
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#93b8f3] bg-white/80 text-[#0e3a9c]"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="7.5" />
                    <circle cx="12" cy="12" r="3.2" />
                  </svg>
                </span>
              </span>
            </span>
          </span>
        </span>
      </button>
    </article>
  );
}

export function DaftarPimpinanFlip({ pimpinan }: DaftarPimpinanFlipProps) {
  const daftarBarisDesktop = susunBarisDesktop(pimpinan);

  return (
    <>
      {/* Tata letak ponsel dan tablet (< 1024px) */}
      <div className="mx-auto grid w-full max-w-[292px] grid-cols-1 gap-x-6 gap-y-9 sm:max-w-[608px] sm:grid-cols-2 md:max-w-[912px] md:grid-cols-3 lg:hidden">
        {pimpinan.map((item, indeks) => {
          const sudut = SUDUT_GANTUNG[indeks % SUDUT_GANTUNG.length];
          return (
            <div key={item.id} className="relative pt-7">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-2 h-[2px] rounded-full bg-[#cbd5e1]"
              />
              <KartuPimpinanFlip
                item={item}
                sudut={sudut}
                panjangTaliAtas={20}
              />
            </div>
          );
        })}
      </div>

      {/* Tata letak desktop dengan tali lengkung (>= 1024px) */}
      <div className="hidden flex-col gap-y-14 lg:flex">
        {daftarBarisDesktop.map(({ baris, awalIndeks }, indeksBaris) => (
          <div key={indeksBaris} className="relative pt-[42px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 44"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-0 h-11 w-full"
            >
              <path
                d="M 0 10 Q 600 44 1200 10"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
            </svg>

            <div className="flex flex-wrap justify-center gap-6 xl:gap-7">
              {baris.map((item, indeksDalamBaris) => {
                const indeksGlobal = awalIndeks + indeksDalamBaris;
                const sudut =
                  SUDUT_GANTUNG[indeksGlobal % SUDUT_GANTUNG.length];
                const panjangTali = tinggiTaliDesktop(
                  indeksDalamBaris,
                  baris.length,
                );

                return (
                  <div
                    key={item.id}
                    className="w-[calc((100%-72px)/4)] xl:w-[calc((100%-84px)/4)]"
                  >
                    <KartuPimpinanFlip
                      item={item}
                      sudut={sudut}
                      panjangTaliAtas={panjangTali}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
