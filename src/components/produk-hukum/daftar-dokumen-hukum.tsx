"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";

export interface DokumenSiapTampil {
  id: string;
  judul: string;
  nomor: string;
  jenisLabel: string;
  tahun: number;
  urlBaca: string | null;
  urlUnduh: string | null;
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
        {dokumen.map((item) => {
          const berkasTersedia = Boolean(item.urlBaca && item.urlUnduh);

          return (
            <li key={item.id}>
              <article className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-xl">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1">
                    <span className="inline-flex h-7 items-center rounded-pill bg-tint px-3 text-caption font-medium text-primary">
                      {item.jenisLabel}
                    </span>
                    <span className="font-sans text-label font-medium tabular-nums lining-nums text-on-surface-variant">
                      {item.tahun}
                    </span>
                  </div>

                  <h3 className="mt-space-sm break-words [overflow-wrap:anywhere] font-heading text-title-sm text-on-surface">
                    {item.judul}
                  </h3>

                  <p className="mt-space-xs break-words [overflow-wrap:anywhere] text-body text-on-surface-variant">
                    {item.nomor}
                  </p>
                </div>

                <div className="shrink-0">
                  {berkasTersedia && item.urlUnduh ? (
                    <div className="grid grid-cols-2 gap-space-sm md:flex md:items-center">
                      <button
                        type="button"
                        onClick={(event) =>
                          bukaDokumen(item, event.currentTarget)
                        }
                        className="inline-flex min-h-12 items-center justify-center rounded-pill bg-primary px-5 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
                      >
                        Baca
                        <span className="sr-only"> {item.judul}</span>
                      </button>

                      <a
                        href={item.urlUnduh}
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-5 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                      >
                        Unduh
                        <span className="sr-only"> {item.judul}</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-label text-on-surface-variant">
                      Berkas tidak tersedia
                    </p>
                  )}
                </div>
              </article>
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
        className="m-auto h-[calc(100dvh-16px)] max-h-[calc(100dvh-16px)] w-[calc(100%-16px)] max-w-[64rem] touch-none overflow-hidden overscroll-contain rounded-xl border border-hairline bg-surface-card p-0 text-on-surface shadow-float backdrop:bg-scrim md:h-[85dvh] md:max-h-[85dvh] md:w-[calc(100%-48px)]"
      >
        <div className="flex h-full w-full flex-col bg-surface-card">
          <div className="flex flex-wrap items-start justify-between gap-space-sm border-b border-hairline px-space-base py-space-md sm:flex-nowrap sm:items-center sm:px-space-lg">
            <h2
              id={judulDialogId}
              className="line-clamp-2 min-w-0 flex-1 break-words [overflow-wrap:anywhere] font-heading text-title-sm text-on-surface"
            >
              {dokumenAktif?.judul ?? ""}
            </h2>

            <div className="flex shrink-0 items-center gap-space-sm">
              {dokumenAktif?.urlUnduh ? (
                <a
                  href={dokumenAktif.urlUnduh}
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                >
                  Unduh
                </a>
              ) : null}

              <button
                ref={tombolTutupRef}
                type="button"
                onClick={tutupDialog}
                className="inline-flex min-h-11 items-center justify-center rounded-pill bg-inverse-surface px-4 text-button text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed motion-reduce:transition-none"
              >
                Tutup
              </button>
            </div>
          </div>

          <div className="border-b border-hairline bg-surface-tray px-space-base py-space-sm sm:px-space-lg">
            <p className="text-caption text-on-surface-variant">
              PDF tidak tampil? Gunakan tombol Unduh.
            </p>
          </div>

          <div className="relative min-h-0 flex-1 touch-auto bg-surface">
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
