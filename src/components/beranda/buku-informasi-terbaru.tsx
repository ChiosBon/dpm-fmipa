"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LogoDpm } from "@/components/logo-dpm";

export interface ItemBukuInformasi {
  id: string;
  nomor: string;
  slug: string;
  judul: string;
  cuplikan: string;
  gambarUrl: string | null;
  tanggalTeks: string;
  tanggalIso: string;
  hariTeks: string;
  bulanTahunTeks: string;
}

interface BukuInformasiTerbaruProps {
  daftar: ItemBukuInformasi[];
}

const ROTASI_TEMPELAN = [
  "-rotate-[1.5deg]",
  "rotate-[1.3deg]",
  "rotate-[1.4deg]",
  "-rotate-[1.2deg]",
] as const;

interface FotoTempelanProps {
  item: ItemBukuInformasi;
  rotasiKelas: string;
  selotipDiKanan: boolean;
}

function FotoTempelan({
  item,
  rotasiKelas,
  selotipDiKanan,
}: FotoTempelanProps) {
  const [urlGagal, setUrlGagal] = useState<string | null>(null);
  const urlBersih = item.gambarUrl?.trim() ?? "";
  const tampilFoto = Boolean(urlBersih && urlGagal !== urlBersih);

  return (
    <div className="relative pt-2.5 pb-1">
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0.5 z-10 h-3 w-11 rounded-[2px] border border-[#b6d1f8] bg-[#dcebfd]/90 shadow-[0_1px_2px_rgba(18,52,120,0.08)] ${
          selotipDiKanan
            ? "right-4 rotate-[6deg]"
            : "left-4 -rotate-[6deg]"
        }`}
      />

      <div
        className={`rounded-[10px] border border-[#dce4f0] bg-surface-card p-1.5 shadow-[0_10px_22px_-14px_rgba(18,52,120,0.22)] transition-transform duration-300 ease-clearday group-hover:rotate-0 group-focus-visible:rotate-0 motion-reduce:rotate-0 motion-reduce:transition-none ${rotasiKelas}`}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-tint sm:aspect-[4/3]">
          {tampilFoto ? (
            <Image
              src={urlBersih}
              alt={item.judul}
              fill
              sizes="(max-width: 639px) 86vw, (max-width: 1023px) 38vw, 220px"
              className="object-cover transition-transform duration-300 ease-clearday group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              onError={() => setUrlGagal(urlBersih)}
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full flex-col justify-between bg-[linear-gradient(155deg,#edf4ff_0%,#dcebfd_100%)] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#b6d1f8] bg-white/85 text-[#1257e3]">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 3.75h7.5L19.25 8.5v11.75a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1Z" />
                    <path d="M14.25 3.75V8.5H19" />
                    <path d="M9.25 13h5.5M9.25 16.25h4" />
                  </svg>
                </span>
                <span className="font-mono text-[11px] font-medium tabular-nums text-[#475569]">
                  #{item.nomor}
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-heading text-[26px] leading-none font-bold tabular-nums text-[#0e3a9c]">
                  {item.hariTeks}
                </span>
                <span className="truncate text-[12px] font-medium text-[#334155]">
                  {item.bulanTahunTeks}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface EntriBukuProps {
  item: ItemBukuInformasi;
  urutanDalamLembar: number;
}

function EntriBuku({ item, urutanDalamLembar }: EntriBukuProps) {
  const fotoDiKanan = urutanDalamLembar === 0 || urutanDalamLembar === 3;
  const rotasiKelas =
    ROTASI_TEMPELAN[urutanDalamLembar % ROTASI_TEMPELAN.length];

  return (
    <article className="min-w-0">
      <Link
        href={`/pengumuman/${item.slug}`}
        className="group block rounded-xl p-3 transition-colors duration-150 ease-clearday hover:bg-[#f4f8ff] active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4"
      >
        <div className="flex flex-col gap-space-base sm:grid sm:grid-cols-12 sm:items-center sm:gap-5">
          <div
            className={`min-w-0 sm:col-span-5 ${
              fotoDiKanan ? "sm:order-2" : "sm:order-1"
            }`}
          >
            <FotoTempelan
              item={item}
              rotasiKelas={rotasiKelas}
              selotipDiKanan={!fotoDiKanan}
            />
          </div>

          <div
            className={`min-w-0 sm:col-span-7 ${
              fotoDiKanan ? "sm:order-1" : "sm:order-2"
            }`}
          >
            <time
              dateTime={item.tanggalIso}
              className="block text-[12.5px] font-medium tabular-nums text-[#475569]"
            >
              {item.nomor} · {item.tanggalTeks}
            </time>

            <h3 className="mt-1.5 line-clamp-2 break-words font-heading text-[18px] leading-[1.3] font-semibold tracking-[-0.015em] text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary">
              {item.judul}
            </h3>

            {item.cuplikan && (
              <p className="mt-2 line-clamp-3 break-words text-[14px] leading-[1.58] text-[#475569]">
                {item.cuplikan}
              </p>
            )}

            <span className="mt-2.5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0e3a9c]">
              <span>Baca kabar</span>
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
                className="transition-transform duration-150 ease-clearday group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              >
                <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

function PanelArsipHalamanKanan() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd7ea] bg-[#f8fbff] px-space-lg py-space-xxl text-center">
      <LogoDpm ukuran="sedang" />
      <p className="mt-space-base font-heading text-title-sm text-on-surface">
        Arsip Kabar DPM FMIPA
      </p>
      <p className="mt-space-xs max-w-[34ch] text-[14px] leading-[1.58] text-[#475569]">
        Seluruh berita, notulensi sidang, dan pengumuman periode berjalan dapat
        ditelusuri lengkap di halaman arsip.
      </p>
      <Link
        href="/pengumuman"
        className="mt-space-lg inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-[#b6d1f8] bg-surface-card px-5 text-[14px] font-medium text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-tint active:bg-tint"
      >
        <span>Buka arsip pengumuman</span>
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
        >
          <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
        </svg>
      </Link>
    </div>
  );
}

export function BukuInformasiTerbaru({ daftar }: BukuInformasiTerbaruProps) {
  const daftarTampil = daftar.slice(0, 4);
  const halamanKiriItems = daftarTampil.slice(0, 2);
  const halamanKananItems = daftarTampil.slice(2, 4);

  return (
    <div>
      <div className="rounded-[20px] bg-[linear-gradient(135deg,#0d3590_0%,#1257e3_48%,#0a2c7a_100%)] p-[7px] shadow-[0_24px_48px_-20px_rgba(18,52,120,0.28),0_6px_16px_-8px_rgba(11,18,32,0.12)] ring-1 ring-inset ring-white/25 sm:rounded-[24px] sm:p-[9px] lg:rounded-[26px] lg:p-[11px]">
        <div className="rounded-[14px] border border-[#cbd7ea] bg-[#e6edf8] p-[3px] lg:rounded-[16px] lg:px-[5px] lg:py-[3px]">
          <div className="relative overflow-hidden rounded-[11px] bg-surface-card lg:rounded-[13px]">
            {/* Lipatan jilid tengah & pembatas buku pita kobalt pada layar desktop */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-16 -translate-x-1/2 bg-[linear-gradient(90deg,rgba(18,52,120,0)_0%,rgba(18,52,120,0.055)_44%,rgba(18,52,120,0.11)_50%,rgba(18,52,120,0.055)_56%,rgba(18,52,120,0)_100%)] lg:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-[#cbd7ea] lg:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 z-20 hidden h-7 w-3 -translate-x-1/2 bg-[linear-gradient(180deg,#0e46bd_0%,#1257e3_100%)] shadow-xs [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)] lg:block"
            />

            {/* Tata letak satu lembar berurutan untuk ponsel & tablet (< 1024px) */}
            <div className="p-4 sm:p-6 lg:hidden">
              <div className="mb-space-sm flex items-center justify-between border-b border-hairline pb-3 text-[12.5px] font-medium text-[#475569]">
                <span>Buletin Parlemen</span>
                <span className="font-mono tabular-nums">
                  {daftarTampil.length} kabar terbaru
                </span>
              </div>

              <div className="divide-y divide-hairline">
                {daftarTampil.map((item, idx) => (
                  <div key={item.id} className="py-2 first:pt-1 last:pb-1">
                    <EntriBuku item={item} urutanDalamLembar={idx} />
                  </div>
                ))}
              </div>
            </div>

            {/* Tata letak dua halaman terbuka untuk desktop (>= 1024px) */}
            <div className="hidden lg:grid lg:grid-cols-2">
              <div className="flex flex-col bg-[linear-gradient(90deg,#ffffff_78%,#f7fafe_100%)] px-10 py-7 xl:px-12">
                <div className="mb-space-base flex items-center justify-between border-b border-hairline pb-3 text-[12.5px] font-medium text-[#475569]">
                  <span>Buletin Parlemen</span>
                  <span className="font-mono tabular-nums">Hal. 01</span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-space-lg">
                  {halamanKiriItems.map((item, idx) => (
                    <EntriBuku
                      key={item.id}
                      item={item}
                      urutanDalamLembar={idx}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col bg-[linear-gradient(270deg,#ffffff_78%,#f7fafe_100%)] px-10 py-7 xl:px-12">
                <div className="mb-space-base flex items-center justify-between border-b border-hairline pb-3 text-[12.5px] font-medium text-[#475569]">
                  <span>DPM FMIPA</span>
                  <span className="font-mono tabular-nums">Hal. 02</span>
                </div>

                {halamanKananItems.length > 0 ? (
                  <div className="flex flex-1 flex-col justify-between gap-space-lg">
                    {halamanKananItems.map((item, idx) => (
                      <EntriBuku
                        key={item.id}
                        item={item}
                        urutanDalamLembar={idx + 2}
                      />
                    ))}
                  </div>
                ) : (
                  <PanelArsipHalamanKanan />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-space-xl flex justify-center md:mt-space-xxl">
        <Link
          href="/pengumuman"
          className="group inline-flex min-h-12 items-center justify-center gap-4 rounded-pill bg-primary py-2 pr-2 pl-6 text-button whitespace-nowrap text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>Lihat semua pengumuman</span>
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-on-primary text-primary"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="transition-transform duration-150 ease-clearday group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              <path d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75" />
            </svg>
          </span>
        </Link>
      </div>
    </div>
  );
}
