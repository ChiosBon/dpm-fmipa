"use client";

import {
  useActionState,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { useFormStatus } from "react-dom";

export interface StatusHapusDialog {
  errorUmum?: string;
}

export interface TombolHapusDialogProps {
  labelPemicu: string;
  judulDialog: string;
  namaItem: string;
  deskripsiDialog: string;
  dataIdAtribut?: Record<string, string>;
  aksi: (
    state: StatusHapusDialog,
    formData: FormData,
  ) => Promise<StatusHapusDialog>;
}

const STATUS_AWAL: StatusHapusDialog = {};
const PANJANG_MAKS_NAMA_DIALOG = 120;

function potongNamaDialog(teks: string): string {
  const bersih = teks.trim();
  if (bersih.length <= PANJANG_MAKS_NAMA_DIALOG) {
    return bersih;
  }
  const potongan = bersih.slice(0, PANJANG_MAKS_NAMA_DIALOG).trimEnd();
  return `${potongan}...`;
}

function TombolKonfirmasiHapus() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-error px-6 text-button text-on-primary transition-colors duration-150 ease-clearday hover:bg-error/90 active:bg-error disabled:bg-surface-tray disabled:text-on-surface-variant motion-reduce:transition-none sm:w-auto sm:min-w-[132px]"
    >
      {pending ? "Menghapus..." : "Ya, hapus"}
    </button>
  );
}

export function TombolHapusDialog({
  labelPemicu,
  judulDialog,
  namaItem,
  deskripsiDialog,
  dataIdAtribut,
  aksi,
}: TombolHapusDialogProps) {
  const [status, kirimHapus, sedangMenghapus] = useActionState(
    aksi,
    STATUS_AWAL,
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  const tombolPemicuRef = useRef<HTMLButtonElement>(null);
  const tombolBatalRef = useRef<HTMLButtonElement>(null);
  const idJudulDialog = useId();
  const idDeskripsiDialog = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const saatTutup = () => {
      requestAnimationFrame(() => {
        tombolPemicuRef.current?.focus();
      });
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

  // Tutup dialog saat rute disembunyikan Next.js Activity agar kunci gulir selalu bersih.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  function bukaDialog() {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (!dialog.open) {
      dialog.showModal();
    }
    tombolBatalRef.current?.focus();
  }

  function tutupDialog() {
    if (sedangMenghapus) {
      return;
    }
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  }

  function tanganiKlikLatar(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      tutupDialog();
    }
  }

  function tanganiKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab" || !dialogRef.current) {
      return;
    }

    const fokusBisa = dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (fokusBisa.length === 0) {
      return;
    }

    const pertama = fokusBisa[0];
    const terakhir = fokusBisa[fokusBisa.length - 1];

    if (event.shiftKey && document.activeElement === pertama) {
      event.preventDefault();
      terakhir.focus();
    } else if (!event.shiftKey && document.activeElement === terakhir) {
      event.preventDefault();
      pertama.focus();
    }
  }

  const namaRingkas = potongNamaDialog(namaItem);

  return (
    <>
      <button
        ref={tombolPemicuRef}
        type="button"
        onClick={bukaDialog}
        aria-label={labelPemicu}
        {...dataIdAtribut}
        className="inline-flex min-h-11 items-center justify-center rounded-pill border border-error bg-surface-card px-4 text-label text-error transition-colors duration-150 ease-clearday hover:bg-error-container active:bg-error-container motion-reduce:transition-none"
      >
        Hapus
      </button>

      <dialog
        ref={dialogRef}
        aria-modal="true"
        aria-labelledby={idJudulDialog}
        aria-describedby={idDeskripsiDialog}
        onCancel={(event) => {
          event.preventDefault();
          tutupDialog();
        }}
        onClick={tanganiKlikLatar}
        onKeyDown={tanganiKeyDown}
        className="m-auto w-[calc(100%-24px)] max-w-[460px] overflow-hidden overscroll-contain rounded-xl border border-hairline bg-surface-card p-0 text-on-surface shadow-float backdrop:bg-scrim"
      >
        <div className="p-space-lg sm:p-space-xl">
          <div className="flex items-start gap-space-md">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-error-container text-error"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4.5M12 16h.01" />
              </svg>
            </span>

            <div className="min-w-0 flex-1">
              <h2
                id={idJudulDialog}
                className="font-heading text-title-sm text-on-surface"
              >
                {judulDialog}
              </h2>
              <p className="mt-space-sm break-words [overflow-wrap:anywhere] text-label text-on-surface">
                &ldquo;{namaRingkas}&rdquo;
              </p>
              <p
                id={idDeskripsiDialog}
                className="mt-space-sm text-body text-on-surface-variant"
              >
                {deskripsiDialog}
              </p>
            </div>
          </div>

          {status.errorUmum ? (
            <div
              role="alert"
              className="mt-space-base flex items-start gap-space-sm rounded-md border border-error/25 bg-error-container px-space-base py-space-md text-label text-error"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mt-0.5 shrink-0"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4.5M12 16h.01" />
              </svg>
              <span>{status.errorUmum}</span>
            </div>
          ) : null}

          <div className="mt-space-lg flex flex-col-reverse gap-space-sm sm:flex-row sm:justify-end">
            <button
              ref={tombolBatalRef}
              type="button"
              disabled={sedangMenghapus}
              onClick={tutupDialog}
              className="inline-flex h-12 w-full items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface disabled:bg-surface-tray disabled:text-on-surface-variant motion-reduce:transition-none sm:w-auto"
            >
              Batal
            </button>

            <form action={kirimHapus} className="w-full sm:w-auto">
              <TombolKonfirmasiHapus />
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}
