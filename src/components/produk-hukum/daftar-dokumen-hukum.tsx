"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { UngkapGulir } from "@/components/beranda/ungkap-gulir";
import type { JenisProdukHukum } from "@/lib/tipe";

export interface DokumenSiapTampil {
  id: string;
  judul: string;
  nomor: string;
  jenis: JenisProdukHukum;
  jenisLabel: string;
  tahun: number;
  urlBaca: string | null;
  urlUnduh: string | null;
}

const KELAS_BADGE_JENIS: Record<JenisProdukHukum, string> = {
  undang_undang: "bg-primary text-on-primary",
  peraturan: "bg-tint text-[#0e3a9c]",
  ketetapan: "bg-[#e6edfe] text-[#1e3a8a]",
  keputusan: "bg-[#eef2f8] text-[#1e293b]",
};

function IkonFolioPdf() {
  return (
    <div
      aria-hidden="true"
      className="hidden h-[60px] w-[50px] shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] border border-[#dce8fb] bg-[#f4f8ff] text-primary sm:flex"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5L14 3.5Z" />
        <path d="M14 3.5v5h5" />
        <path d="M9 13h6M9 16.5h4" />
      </svg>
      <span className="font-sans text-[10px] leading-none font-bold tracking-[0.06em] text-[#0e3a9c]">
        PDF
      </span>
    </div>
  );
}

function IkonBaca() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.25 10s2.8-5 7.75-5 7.75 5 7.75 5-2.8 5-7.75 5-7.75-5-7.75-5Z" />
      <circle cx="10" cy="10" r="2.25" />
    </svg>
  );
}

function IkonUnduh() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 3.25v9.5M6.25 9.5 10 13.25l3.75-3.75" />
      <path d="M3.75 14.5v1a1.5 1.5 0 0 0 1.5 1.5h9.5a1.5 1.5 0 0 0 1.5-1.5v-1" />
    </svg>
  );
}

function IkonTabBaru() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11.5 3.75h4.75V8.5M16.25 3.75 9.5 10.5" />
      <path d="M15.25 11.75v3a1.5 1.5 0 0 1-1.5 1.5h-8.5a1.5 1.5 0 0 1-1.5-1.5v-8.5a1.5 1.5 0 0 1 1.5-1.5h3" />
    </svg>
  );
}

export function DaftarDokumenHukum({
  dokumen,
}: {
  dokumen: readonly DokumenSiapTampil[];
}) {
  const [dokumenAktif, setDokumenAktif] = useState<DokumenSiapTampil | null>(
    null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tombolTutupRef = useRef<HTMLButtonElement>(null);
  const tombolPemicuRef = useRef<HTMLButtonElement | null>(null);
  const judulDialogId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const saatTutup = () => {
      setDokumenAktif(null);
      const pemicu = tombolPemicuRef.current;
      tombolPemicuRef.current = null;
      if (pemicu) {
        requestAnimationFrame(() => {
          pemicu.focus();
        });
      }
    };

    const saatRoda = (event: WheelEvent) => {
      if (dialog.open) {
        event.preventDefault();
      }
    };

    dialog.addEventListener("close", saatTutup);
    dialog.addEventListener("wheel", saatRoda, { passive: false });
    return () => {
      dialog.removeEventListener("close", saatTutup);
      dialog.removeEventListener("wheel", saatRoda);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dokumenAktif) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }
    tombolTutupRef.current?.focus();
  }, [dokumenAktif]);

  // Tutup dialog saat Next.js Activity menyembunyikan rute ini agar state dan kunci gulir bersih.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  function bukaDokumen(item: DokumenSiapTampil, pemicu: HTMLButtonElement) {
    tombolPemicuRef.current = pemicu;
    setDokumenAktif(item);
  }

  function tutupDialog() {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      setDokumenAktif(null);
    }
  }

  function tanganiKlikLatar(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      tutupDialog();
    }
  }

  return (
    <>
      <ul role="list" className="list-none space-y-space-base">
        {dokumen.map((item, indeks) => {
          const berkasTersedia = Boolean(item.urlBaca && item.urlUnduh);

          return (
            <li key={item.id}>
              <UngkapGulir delayMs={Math.min(indeks, 5) * 55}>
                <div className="rounded-[24px] bg-surface-tray p-1.5 transition-all duration-200 ease-clearday hover:-translate-y-0.5 hover:bg-[#e1ecfe] hover:shadow-[0_16px_34px_-18px_rgba(18,52,120,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <article className="group flex flex-col gap-space-base rounded-[18px] border border-hairline bg-surface-card p-5 transition-colors duration-200 ease-clearday sm:p-6 md:flex-row md:items-center md:justify-between md:gap-space-xl motion-reduce:transition-none">
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <IkonFolioPdf />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex h-7 items-center rounded-pill px-3 text-[12px] font-semibold ${KELAS_BADGE_JENIS[item.jenis]}`}
                      >
                        {item.jenisLabel}
                      </span>

                      <span className="inline-flex h-7 items-center rounded-pill bg-surface-tray px-3 font-sans text-[12px] font-medium tabular-nums lining-nums text-[#334155]">
                        Tahun {item.tahun}
                      </span>
                    </div>

                    <h3 className="mt-2.5 break-words [overflow-wrap:anywhere] font-heading text-[18px] leading-[1.3] font-semibold tracking-[-0.015em] text-on-surface sm:text-[20px]">
                      {item.judul}
                    </h3>

                    <p className="mt-1.5 break-words [overflow-wrap:anywhere] text-[14px] font-medium text-[#475569]">
                      {item.nomor}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {berkasTersedia && item.urlUnduh ? (
                    <div className="grid grid-cols-2 gap-space-sm md:flex md:items-center">
                      <button
                        type="button"
                        onClick={(event) =>
                          bukaDokumen(item, event.currentTarget)
                        }
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-pill bg-primary px-5 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
                      >
                        <IkonBaca />
                        <span>Baca</span>
                        <span className="sr-only"> {item.judul}</span>
                      </button>

                      <a
                        href={item.urlUnduh}
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-pill border border-[#c7d9f5] bg-surface-card px-5 text-button text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-[#eef5ff] active:bg-tint motion-reduce:transition-none"
                      >
                        <IkonUnduh />
                        <span>Unduh</span>
                        <span className="sr-only"> {item.judul}</span>
                      </a>
                    </div>
                  ) : (
                    <p className="inline-flex min-h-11 items-center rounded-pill bg-surface-tray px-4 text-label text-[#475569]">
                      Berkas tidak tersedia
                    </p>
                  )}
                </div>
              </article>
                </div>
              </UngkapGulir>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-modal="true"
        aria-labelledby={judulDialogId}
        onCancel={(event) => {
          event.preventDefault();
          tutupDialog();
        }}
        onClick={tanganiKlikLatar}
        className="m-auto h-[calc(100dvh-16px)] max-h-[calc(100dvh-16px)] w-[calc(100%-16px)] max-w-[66rem] touch-none overflow-hidden overscroll-contain rounded-[24px] border border-[#dce8fb] bg-surface-card p-0 text-on-surface shadow-float backdrop:bg-scrim md:h-[86dvh] md:max-h-[86dvh] md:w-[calc(100%-48px)]"
      >
        <div className="flex h-full w-full flex-col overflow-hidden bg-surface-card">
          <div className="flex shrink-0 flex-col gap-3 border-b border-hairline px-space-base py-space-md sm:flex-row sm:items-center sm:justify-between sm:px-space-lg">
            <div className="min-w-0 flex-1">
              {dokumenAktif ? (
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex h-6 items-center rounded-pill px-2.5 text-[11.5px] font-semibold ${KELAS_BADGE_JENIS[dokumenAktif.jenis]}`}
                  >
                    {dokumenAktif.jenisLabel}
                  </span>
                  <span className="inline-flex h-6 items-center rounded-pill bg-surface-tray px-2.5 text-[11.5px] font-medium tabular-nums lining-nums text-[#334155]">
                    Tahun {dokumenAktif.tahun}
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-[#475569]">
                    {dokumenAktif.nomor}
                  </span>
                </div>
              ) : null}

              <h2
                id={judulDialogId}
                className="line-clamp-2 break-words [overflow-wrap:anywhere] font-heading text-title-sm text-on-surface"
              >
                {dokumenAktif?.judul ?? ""}
              </h2>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
              {dokumenAktif?.urlBaca ? (
                <a
                  href={dokumenAktif.urlBaca}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-[#c7d9f5] bg-surface-card px-4 text-label font-medium text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-[#eef5ff] active:bg-tint motion-reduce:transition-none"
                >
                  <IkonTabBaru />
                  <span>Buka tab baru</span>
                </a>
              ) : null}

              {dokumenAktif?.urlUnduh ? (
                <a
                  href={dokumenAktif.urlUnduh}
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-4 text-label font-medium text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                >
                  <IkonUnduh />
                  <span>Unduh</span>
                </a>
              ) : null}

              <button
                ref={tombolTutupRef}
                type="button"
                onClick={tutupDialog}
                className="inline-flex min-h-11 items-center justify-center rounded-pill bg-inverse-surface px-4 text-label font-medium text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed motion-reduce:transition-none"
              >
                Tutup
              </button>
            </div>
          </div>

          <div className="shrink-0 border-b border-[#dce8fb] bg-[#eef5ff] px-space-base py-space-sm sm:px-space-lg">
            <p className="text-caption font-medium text-[#0e3a9c]">
              PDF tidak tampil? Gunakan tombol Unduh atau Buka tab baru.
            </p>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden touch-auto bg-surface">
            {dokumenAktif?.urlBaca ? (
              <iframe
                key={dokumenAktif.id}
                src={dokumenAktif.urlBaca}
                title={`Dokumen: ${dokumenAktif.judul}`}
                className="h-full w-full border-0"
              />
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
