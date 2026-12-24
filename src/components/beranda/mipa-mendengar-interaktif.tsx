"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  KONTEN_MIPA_MENDENGAR,
  type JenisMasukanId,
} from "@/content/mipa-mendengar";

const DAFTAR_JENIS = KONTEN_MIPA_MENDENGAR.daftarJenis;

function IkonMasukan({ id }: { id: JenisMasukanId }) {
  if (id === "aspirasi") {
    return (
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
        <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.53L4 19.5l1.47-4.53A7.5 7.5 0 1 1 20 11.5Z" />
      </svg>
    );
  }

  if (id === "kritik") {
    return (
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
        <path d="M12 20h9" />
        <path d="M16.5 3.75a2.12 2.12 0 1 1 3 3L7.25 19l-4 1 1-4L16.5 3.75Z" />
      </svg>
    );
  }

  if (id === "saran") {
    return (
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
        <path d="M9 18h6" />
        <path d="M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.75 10.68c.63.52 1 1.29 1.07 2.1l.05.47h5.26l.05-.47c.07-.81.44-1.58 1.07-2.1A6 6 0 0 0 12 3Z" />
      </svg>
    );
  }

  return (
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export function MipaMendengarInteraktif() {
  const [idAktif, setIdAktif] = useState<JenisMasukanId>(DAFTAR_JENIS[0].id);
  const tombolRef = useRef<Array<HTMLButtonElement | null>>([]);

  const itemAktif =
    DAFTAR_JENIS.find((item) => item.id === idAktif) ?? DAFTAR_JENIS[0];

  function tanganiNavigasiKeyboard(
    event: KeyboardEvent<HTMLButtonElement>,
    indeksSekarang: number,
  ) {
    let indeksBaru = indeksSekarang;

    if (event.key === "ArrowRight") {
      indeksBaru = (indeksSekarang + 1) % DAFTAR_JENIS.length;
    } else if (event.key === "ArrowLeft") {
      indeksBaru =
        (indeksSekarang - 1 + DAFTAR_JENIS.length) % DAFTAR_JENIS.length;
    } else if (event.key === "Home") {
      indeksBaru = 0;
    } else if (event.key === "End") {
      indeksBaru = DAFTAR_JENIS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const target = DAFTAR_JENIS[indeksBaru];
    setIdAktif(target.id);
    tombolRef.current[indeksBaru]?.focus();
  }

  return (
    <div className="rounded-[20px] border border-white/25 bg-surface-card p-5 text-on-surface shadow-[0_20px_44px_-18px_rgba(9,28,71,0.32)] sm:p-6">
      <p className="text-[13px] font-medium text-on-surface-variant">
        Jenis masukan yang diterima
      </p>

      <div
        role="tablist"
        aria-label="Jenis masukan MIPA Mendengar"
        className="mt-space-sm grid grid-cols-2 gap-1.5 rounded-[14px] bg-surface-tray p-1.5 sm:grid-cols-4"
      >
        {DAFTAR_JENIS.map((item, indeks) => {
          const aktif = item.id === itemAktif.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tombolRef.current[indeks] = el;
              }}
              type="button"
              role="tab"
              id={`tab-masukan-${item.id}`}
              aria-selected={aktif}
              aria-controls={`panel-masukan-${item.id}`}
              tabIndex={aktif ? 0 : -1}
              onClick={() => setIdAktif(item.id)}
              onKeyDown={(e) => tanganiNavigasiKeyboard(e, indeks)}
              className={`min-h-11 rounded-[10px] px-3 text-[13.5px] transition-colors duration-150 ease-clearday ${
                aktif
                  ? "bg-surface-card font-semibold text-[#0e3a9c] shadow-xs ring-1 ring-hairline"
                  : "font-medium text-on-surface-variant hover:bg-surface-card/60 hover:text-on-surface"
              }`}
            >
              {item.nama}
            </button>
          );
        })}
      </div>

      <div
        key={itemAktif.id}
        role="tabpanel"
        id={`panel-masukan-${itemAktif.id}`}
        aria-labelledby={`tab-masukan-${itemAktif.id}`}
        tabIndex={0}
        className="tab-panel-masuk mt-space-base rounded-[14px] border border-hairline bg-[#f8fbff] p-4 sm:p-5"
      >
        <div className="flex items-start gap-space-md">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-tint text-[#0e3a9c]"
          >
            <IkonMasukan id={itemAktif.id} />
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="font-heading text-title-sm text-on-surface">
              {itemAktif.nama}
            </h3>
            <p className="mt-1 text-[14.5px] leading-[1.6] text-on-surface-variant">
              {itemAktif.keterangan}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
