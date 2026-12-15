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

interface MediaBeritaProps {
  item: ItemBukuInformasi;
  varian: "utama" | "ringkas";
}

function MediaBerita({ item, varian }: MediaBeritaProps) {
  const [urlGagal, setUrlGagal] = useState<string | null>(null);
  const urlBersih = item.gambarUrl?.trim() ?? "";
  const tampilFoto = Boolean(urlBersih && urlGagal !== urlBersih);
  const adalahUtama = varian === "utama";

  return (
    <div
      className={`relative border border-[#d6e0f0] bg-white ${
        adalahUtama
          ? "rounded-[8px] p-1.5 shadow-[0_10px_22px_-16px_rgba(9,24,62,0.3)]"
          : "rounded-[6px] p-1 shadow-[0_6px_14px_-12px_rgba(9,24,62,0.22)]"
      }`}
    >
      {adalahUtama && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -left-1 z-10 h-3.5 w-3.5 rounded-tl-[4px] border-t-2 border-l-2 border-[#0e3a9c]/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1 -bottom-1 z-10 h-3.5 w-3.5 rounded-br-[4px] border-r-2 border-b-2 border-[#0e3a9c]/55"
          />
        </>
      )}

      <div
        className={`relative w-full overflow-hidden bg-tint ${
          adalahUtama
            ? "aspect-[16/9] rounded-[5px]"
            : "aspect-[16/10] rounded-[4px] sm:aspect-[4/3]"
        }`}
      >
        {tampilFoto ? (
          <Image
            src={urlBersih}
            alt={item.judul}
            fill
            sizes={
              adalahUtama
                ? "(max-width: 639px) 84vw, (max-width: 1023px) 44vw, 480px"
                : "(max-width: 639px) 84vw, (max-width: 1023px) 38vw, 152px"
            }
            className="object-cover transition-transform duration-300 ease-clearday group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            onError={() => setUrlGagal(urlBersih)}
          />
        ) : (
          <div
            aria-hidden="true"
            className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#eff5ff_0%,#dcebfd_100%)] ${
              adalahUtama ? "p-4 sm:p-5" : "p-2.5 sm:p-3"
            }`}
          >
            {adalahUtama && (
              <svg
                viewBox="0 0 260 260"
                fill="none"
                className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 text-[#0e3a9c]/[0.08]"
              >
                <circle
                  cx="130"
                  cy="130"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="130"
                  cy="130"
                  r="90"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="130"
                  cy="130"
                  r="122"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            )}

            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center justify-center rounded-[5px] border border-[#b6d1f8] bg-white/90 text-[#0e3a9c] ${
                    adalahUtama ? "h-8 w-8" : "h-6 w-6"
                  }`}
                >
                  <svg
                    width={adalahUtama ? "16" : "13"}
                    height={adalahUtama ? "16" : "13"}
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
                {adalahUtama && (
                  <span className="text-[12px] font-semibold text-[#0e3a9c]">
                    Pengumuman Resmi DPM FMIPA
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-[#334155]">
                #{item.nomor}
              </span>
            </div>

            {adalahUtama && (
              <div className="relative z-10 my-auto flex flex-col gap-2 py-2">
                <span className="h-[2px] w-12 rounded-full bg-[#0e3a9c]/35" />
                <p className="line-clamp-2 max-w-[34ch] font-heading text-[16px] leading-[1.3] font-semibold text-[#0b2259]/90 sm:text-[18px]">
                  {item.judul}
                </p>
              </div>
            )}

            <div className="relative z-10 flex items-baseline justify-between gap-2 border-t border-[#0e3a9c]/12 pt-2">
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-heading leading-none font-bold tabular-nums text-[#0e3a9c] ${
                    adalahUtama ? "text-[30px] sm:text-[34px]" : "text-[22px]"
                  }`}
                >
                  {item.hariTeks}
                </span>
                <span
                  className={`truncate font-medium text-[#334155] ${
                    adalahUtama ? "text-[13px]" : "text-[11.5px]"
                  }`}
                >
                  {item.bulanTahunTeks}
                </span>
              </div>
              {adalahUtama && (
                <span className="text-[11.5px] font-medium text-[#334155]">
                  Arsip Digital
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function IkonPanahKecil() {
  return (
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
  );
}

function EntriUtama({
  item,
  tataLetak = "vertikal",
}: {
  item: ItemBukuInformasi;
  tataLetak?: "vertikal" | "tablet";
}) {
  const adalahTablet = tataLetak === "tablet";

  return (
    <article className="min-w-0">
      <Link
        href={`/pengumuman/${item.slug}`}
        className={`group block rounded-[8px] transition-colors duration-150 ease-clearday hover:bg-[#f2f7ff] active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          adalahTablet
            ? "p-3 sm:grid sm:grid-cols-12 sm:items-center sm:gap-5 sm:p-4"
            : "flex flex-col p-2.5 sm:p-3"
        }`}
      >
        <div className={adalahTablet ? "sm:col-span-5" : "w-full"}>
          <MediaBerita item={item} varian="utama" />
        </div>

        <div
          className={
            adalahTablet
              ? "mt-3.5 min-w-0 sm:col-span-7 sm:mt-0"
              : "mt-4 flex flex-1 flex-col"
          }
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center rounded-[5px] bg-tint px-2 py-0.5 text-[11.5px] font-semibold text-[#0e3a9c]">
              Terbaru
            </span>
            <time
              dateTime={item.tanggalIso}
              className="text-[12.5px] font-medium tabular-nums text-[#475569]"
            >
              {item.nomor} · {item.tanggalTeks}
            </time>
          </div>

          <h3 className="mt-2.5 line-clamp-2 break-words font-heading text-[21px] leading-[1.24] font-semibold tracking-[-0.02em] text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary xl:text-[24px]">
            {item.judul}
          </h3>

          {item.cuplikan && (
            <p className="mt-2.5 line-clamp-4 break-words text-[14.5px] leading-[1.64] text-[#475569]">
              {item.cuplikan}
            </p>
          )}

          <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 self-start text-[14px] font-semibold text-[#0e3a9c] group-hover:underline group-hover:underline-offset-4">
            <span>Baca selengkapnya</span>
            <IkonPanahKecil />
          </span>
        </div>
      </Link>
    </article>
  );
}

function EntriSekunder({
  item,
  rentangPenuhTablet = false,
}: {
  item: ItemBukuInformasi;
  rentangPenuhTablet?: boolean;
}) {
  return (
    <article
      className={`min-w-0 ${rentangPenuhTablet ? "sm:col-span-2 lg:col-span-1" : ""}`}
    >
      <Link
        href={`/pengumuman/${item.slug}`}
        className="group block rounded-[8px] p-2.5 transition-colors duration-150 ease-clearday hover:bg-[#f2f7ff] active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-3"
      >
        <div
          className={`flex flex-col gap-3 ${
            rentangPenuhTablet
              ? "sm:grid sm:grid-cols-12 sm:items-center sm:gap-4"
              : "lg:grid lg:grid-cols-12 lg:items-center lg:gap-4"
          }`}
        >
          <div
            className={
              rentangPenuhTablet
                ? "sm:col-span-4 lg:col-span-4"
                : "w-full lg:col-span-4"
            }
          >
            <MediaBerita item={item} varian="ringkas" />
          </div>

          <div
            className={`min-w-0 ${
              rentangPenuhTablet
                ? "sm:col-span-8 lg:col-span-8"
                : "lg:col-span-8"
            }`}
          >
            <time
              dateTime={item.tanggalIso}
              className="block text-[12px] font-medium tabular-nums text-[#475569]"
            >
              {item.nomor} · {item.tanggalTeks}
            </time>

            <h3 className="mt-1 line-clamp-2 break-words font-heading text-[16.5px] leading-[1.3] font-semibold tracking-[-0.015em] text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary">
              {item.judul}
            </h3>

            {item.cuplikan && (
              <p className="mt-1.5 line-clamp-2 break-words text-[13.5px] leading-[1.55] text-[#475569]">
                {item.cuplikan}
              </p>
            )}

            <span className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-[13px] font-semibold text-[#0e3a9c] group-hover:underline group-hover:underline-offset-4">
              <span>Baca kabar</span>
              <IkonPanahKecil />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

function PanelArsipHalamanKanan() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-[#c7d6ec] bg-[#f8fbff] px-space-lg py-space-xxl text-center">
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
        className="mt-space-lg inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-[#b6d1f8] bg-surface-card px-5 text-[14px] font-medium text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-tint active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>Buka arsip pengumuman</span>
        <IkonPanahKecil />
      </Link>
    </div>
  );
}

export function BukuInformasiTerbaru({ daftar }: BukuInformasiTerbaruProps) {
  const daftarTampil = daftar.slice(0, 4);
  const kabarUtama = daftarTampil[0];
  const kabarSekunder = daftarTampil.slice(1, 4);

  if (!kabarUtama) {
    return null;
  }

  return (
    <div>
      {/* Panggung buku hardcover terbuka dengan pita pembatas buku di bawah jilid */}
      <div className="relative pb-6">
        {/* Ujung pita pembatas buku sutra biru yang menjuntai di bawah sampul (desktop) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 z-0 hidden h-10 w-[22px] -translate-x-1/2 bg-[linear-gradient(180deg,#092466_0%,#1257e3_52%,#0e46bd_100%)] drop-shadow-[0_6px_8px_rgba(9,24,62,0.28)] [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)] lg:block"
        />

        {/* Sampul luar hardcover kain biru-navy DPM FMIPA */}
        <div className="buku-sampul-kain relative z-10 rounded-[10px] pt-[10px] pr-[10px] pb-[15px] pl-[16px] shadow-[0_2px_4px_rgba(9,24,62,0.18),0_20px_38px_-16px_rgba(11,30,78,0.3),0_34px_64px_-28px_rgba(11,30,78,0.22)] ring-1 ring-inset ring-white/18 sm:rounded-[12px] sm:pt-[11px] sm:pr-[12px] sm:pb-[16px] sm:pl-[20px] lg:px-[14px] lg:pt-[12px] lg:pb-[18px]">
          {/* Garis embos tipis & siku sudut buku di sepanjang tepi sampul hardcover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[5px] rounded-[7px] border border-white/15 sm:rounded-[8px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[5px] left-[5px] hidden h-5 w-5 rounded-tl-[7px] border-t-2 border-l-2 border-[#93c5fd]/45 lg:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[5px] right-[5px] hidden h-5 w-5 rounded-tr-[7px] border-t-2 border-r-2 border-[#93c5fd]/45 lg:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[5px] left-[5px] hidden h-5 w-5 rounded-bl-[7px] border-b-2 border-l-2 border-[#93c5fd]/45 lg:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[5px] bottom-[5px] hidden h-5 w-5 rounded-br-[7px] border-r-2 border-b-2 border-[#93c5fd]/45 lg:block"
          />

          {/* Punggung jilid kiri pada tampilan ponsel & tablet (< 1024px) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[16px] rounded-l-[10px] bg-[linear-gradient(90deg,#07163b_0%,#0d2b70_58%,#061334_100%)] sm:w-[20px] sm:rounded-l-[12px] lg:hidden"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-14 left-0 h-[3px] w-[14px] bg-white/15 sm:w-[18px] lg:hidden"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-16 left-0 h-[3px] w-[14px] bg-white/15 sm:w-[18px] lg:hidden"
          />

          {/* Dudukan punggung jilid tengah di tepi atas & bawah sampul (desktop >= 1024px) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 hidden h-[13px] w-20 -translate-x-1/2 rounded-b-[8px] border-x border-white/12 bg-[linear-gradient(90deg,#091e52_0%,#05112f_48%,#091e52_100%)] shadow-[inset_0_-2px_4px_rgba(0,0,0,0.35)] lg:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 hidden h-[19px] w-20 -translate-x-1/2 rounded-t-[8px] border-x border-white/12 bg-[linear-gradient(90deg,#091e52_0%,#05112f_48%,#091e52_100%)] shadow-[inset_0_2px_5px_rgba(0,0,0,0.4)] lg:block"
          />

          {/* Blok tumpukan halaman (tepi kertas kiri, kanan, dan bawah) */}
          <div className="relative">
            {/* Tepi tumpukan kertas bagian bawah */}
            <div
              aria-hidden="true"
              className="buku-tepi-kertas-horizontal pointer-events-none absolute inset-x-[4px] -bottom-[7px] h-[8px] rounded-b-[4px] border-x border-b border-[#b9c8e2] shadow-[0_3px_6px_rgba(6,17,45,0.32)] lg:inset-x-[8px] lg:-bottom-[8px] lg:h-[9px]"
            >
              {/* Lekukan V di tengah tumpukan kertas bawah tepat di bawah jilid desktop */}
              <span className="absolute inset-y-0 left-1/2 hidden w-12 -translate-x-1/2 bg-[linear-gradient(90deg,rgba(154,175,212,0)_0%,rgba(124,148,191,0.55)_46%,rgba(88,112,158,0.8)_50%,rgba(124,148,191,0.55)_54%,rgba(154,175,212,0)_100%)] lg:block" />
            </div>

            {/* Lapisan tumpukan tepi kertas kanan (semua lebar) & kiri (desktop) */}
            <div className="relative flex rounded-[4px] bg-[#dde6f5] shadow-[0_4px_12px_rgba(5,14,38,0.34)]">
              {/* Tumpukan tepi kertas sebelah kiri (desktop) */}
              <div
                aria-hidden="true"
                className="buku-tepi-kertas-vertikal hidden w-[11px] shrink-0 rounded-l-[4px] border-y border-l border-[#b8c7e1] shadow-[inset_-3px_0_5px_rgba(18,52,120,0.12)] lg:block"
              />

              {/* Lembar kertas terbuka utama */}
              <div className="relative min-w-0 flex-1 overflow-hidden rounded-l-[3px] border-y border-[#c7d6ec] bg-surface-card lg:rounded-none lg:border-x lg:border-[#c9d7ec]">
                {/* Lekukan bayangan jilid tengah, garis lipatan, jahitan jilid, & pangkal pita atas (desktop) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-[#9fb3d4]/85 lg:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-1/2 z-10 hidden h-4 w-24 -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(18,52,120,0.14)_0%,rgba(18,52,120,0)_74%)] lg:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[24%] left-1/2 z-10 hidden h-3 w-[3px] -translate-x-1/2 rounded-full bg-[#8ea5cb]/70 lg:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[50%] left-1/2 z-10 hidden h-3 w-[3px] -translate-x-1/2 rounded-full bg-[#8ea5cb]/70 lg:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[76%] left-1/2 z-10 hidden h-3 w-[3px] -translate-x-1/2 rounded-full bg-[#8ea5cb]/70 lg:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-1/2 z-20 hidden h-6 w-3.5 -translate-x-1/2 border-x border-white/25 bg-[linear-gradient(180deg,#0c3799_0%,#1257e3_100%)] shadow-[0_2px_4px_rgba(9,24,62,0.22)] lg:block"
                />

                {/* Tampilan buku terbuka satu halaman untuk ponsel (< 640px) & tablet (640px-1023px) */}
                <div className="bg-[linear-gradient(90deg,#edf3fb_0%,#ffffff_5%,#ffffff_96%,#f7fafe_100%)] p-4 sm:p-6 lg:hidden">
                  <div className="mb-4 flex items-center justify-between border-b-2 border-double border-[#d6e0f0] pb-2.5 text-[12.5px] font-semibold text-[#334155]">
                    <span>Buletin Parlemen</span>
                    <span className="font-medium tabular-nums text-[#475569]">
                      {daftarTampil.length} kabar terbaru
                    </span>
                  </div>

                  {/* Sorotan utama (#01): vertikal di ponsel, horizontal 12-kolom di tablet */}
                  <div className="sm:hidden">
                    <EntriUtama item={kabarUtama} tataLetak="vertikal" />
                  </div>
                  <div className="hidden sm:block">
                    <EntriUtama item={kabarUtama} tataLetak="tablet" />
                  </div>

                  {kabarSekunder.length > 0 && (
                    <div className="mt-4 border-t border-[#e2eaf5] pt-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                        {kabarSekunder.map((item, indeks) => (
                          <EntriSekunder
                            key={item.id}
                            item={item}
                            rentangPenuhTablet={
                              kabarSekunder.length === 3 && indeks === 2
                            }
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Tampilan buku terbuka dua halaman penuh untuk desktop (>= 1024px) */}
                <div className="hidden lg:grid lg:grid-cols-2">
                  {/* Halaman Kiri (Hal. 01): Sorotan Kabar Utama */}
                  <div className="buku-halaman-kiri flex flex-col px-9 pt-6 pb-5 xl:px-11">
                    <div className="mb-4 flex items-center justify-between border-b-2 border-double border-[#d5e0f0] pb-2 text-[12.5px] font-semibold text-[#334155]">
                      <span>Buletin Parlemen</span>
                      <span className="font-medium tabular-nums text-[#475569]">
                        Hal. 01
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-center">
                      <EntriUtama item={kabarUtama} tataLetak="vertikal" />
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#e5ecf6] pt-2.5 text-[12px] text-[#475569]">
                      <span>DPM FMIPA</span>
                      <span>Catatan Kegiatan & Sidang</span>
                    </div>
                  </div>

                  {/* Halaman Kanan (Hal. 02): Daftar Kabar Terbaru Lainnya */}
                  <div className="buku-halaman-kanan flex flex-col px-9 pt-6 pb-5 xl:px-11">
                    <div className="mb-3.5 flex items-center justify-between border-b-2 border-double border-[#d5e0f0] pb-2 text-[12.5px] font-semibold text-[#334155]">
                      <span>Kabar Lainnya</span>
                      <span className="font-medium tabular-nums text-[#475569]">
                        Hal. 02
                      </span>
                    </div>

                    {kabarSekunder.length > 0 ? (
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="divide-y divide-[#e4ecf7]">
                          {kabarSekunder.map((item) => (
                            <div
                              key={item.id}
                              className="py-1.5 first:pt-0 last:pb-0"
                            >
                              <EntriSekunder item={item} />
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#e5ecf6] pt-2.5 text-[12px] text-[#475569]">
                          <span>Edisi Berjalan</span>
                          <span className="tabular-nums">
                            01 - {String(daftarTampil.length).padStart(2, "0")}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <PanelArsipHalamanKanan />
                    )}
                  </div>
                </div>
              </div>

              {/* Tumpukan tepi kertas sebelah kanan (semua lebar layar) */}
              <div
                aria-hidden="true"
                className="buku-tepi-kertas-vertikal w-[8px] shrink-0 rounded-r-[4px] border-y border-r border-[#b8c7e1] shadow-[inset_3px_0_5px_rgba(18,52,120,0.12)] sm:w-[9px] lg:w-[11px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* CTA utama di tengah bawah buku untuk membuka arsip pengumuman */}
      <div className="mt-space-lg flex justify-center md:mt-space-xl">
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
