import type { RefObject } from "react";
import { LogoDpm } from "@/components/logo-dpm";

const HURUF_DPM = ["D", "P", "M"] as const;
const HURUF_FMIPA = ["F", "M", "I", "P", "A"] as const;

interface TeksHeroInteraktifProps {
  sebagaiHeading?: boolean;
  garisRef?: RefObject<HTMLSpanElement | null>;
}

export function TeksHeroInteraktif({
  sebagaiHeading = false,
  garisRef,
}: TeksHeroInteraktifProps) {
  const kelasHuruf = sebagaiHeading
    ? "inline-block transition-transform duration-200 ease-clearday hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    : "inline-block";

  const isiJudul = (
    <>
      <span
        aria-hidden={sebagaiHeading ? true : undefined}
        className="inline-flex items-center text-white drop-shadow-[0_10px_28px_rgba(9,24,62,0.42)]"
      >
        {HURUF_DPM.map((huruf, indeks) => (
          <span key={indeks} className={kelasHuruf}>
            {huruf}
          </span>
        ))}
      </span>

      <span
        aria-hidden={sebagaiHeading ? true : undefined}
        className="inline-flex items-center rounded-[14px] bg-white px-3.5 py-1 text-[#0e3a9c] shadow-[0_18px_40px_-12px_rgba(9,24,62,0.45)] sm:rounded-[18px] sm:px-5 sm:py-1.5"
      >
        {HURUF_FMIPA.map((huruf, indeks) => (
          <span key={indeks} className={kelasHuruf}>
            {huruf}
          </span>
        ))}
      </span>
    </>
  );

  const kelasJudul =
    "mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-heading text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.03em] sm:mt-3 sm:gap-x-4 sm:text-[3.75rem] lg:text-[4.5rem]";

  return (
    <div className="flex flex-col items-center text-center">
      <div aria-hidden="true" className="flex items-center justify-center">
        <LogoDpm ukuran="hero" prioritas />
      </div>

      <p className="mt-4 text-[12px] leading-[1.35] font-semibold tracking-[0.16em] text-[#edf4ff] uppercase sm:mt-5 sm:text-[13px]">
        Dewan Perwakilan Mahasiswa
      </p>

      {sebagaiHeading ? (
        <h1 id="judul-beranda" aria-label="DPM FMIPA" className={kelasJudul}>
          {isiJudul}
        </h1>
      ) : (
        <div className={kelasJudul}>{isiJudul}</div>
      )}

      <span
        ref={garisRef}
        aria-hidden="true"
        style={garisRef ? { transform: "scaleX(0)" } : undefined}
        className="mt-4 block h-[3px] w-28 origin-center rounded-full bg-white/85 sm:mt-5 sm:w-36"
      />
    </div>
  );
}
