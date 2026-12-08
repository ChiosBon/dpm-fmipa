import type { CSSProperties } from "react";

const HURUF_DPM = [
  { teks: "D", jeda: 60, sudut: -5 },
  { teks: "P", jeda: 105, sudut: 4 },
  { teks: "M", jeda: 150, sudut: -3 },
] as const;

const HURUF_FMIPA = [
  { teks: "F", jeda: 200, sudut: 4 },
  { teks: "M", jeda: 245, sudut: -4 },
  { teks: "I", jeda: 290, sudut: 3 },
  { teks: "P", jeda: 335, sudut: -5 },
  { teks: "A", jeda: 380, sudut: 4 },
] as const;

function gayaHuruf(jeda: number, sudut: number): CSSProperties {
  return {
    "--jeda-huruf": `${jeda}ms`,
    "--sudut-huruf": `${sudut}deg`,
  } as CSSProperties;
}

export function TeksHeroInteraktif() {
  return (
    <h1
      id="judul-beranda"
      aria-label="DPM FMIPA"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-heading text-[2.75rem] leading-[1.04] font-extrabold tracking-[-0.025em] sm:gap-x-4 sm:text-[3.75rem] lg:text-[4.5rem]"
    >
      <span aria-hidden="true" className="inline-flex items-center">
        {HURUF_DPM.map((item, indeks) => (
          <span
            key={indeks}
            style={gayaHuruf(item.jeda, item.sudut)}
            className="hero-huruf text-white drop-shadow-[0_8px_24px_rgba(9,28,71,0.28)]"
          >
            <span className="inline-block transition-transform duration-200 ease-clearday hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              {item.teks}
            </span>
          </span>
        ))}
      </span>

      <span
        aria-hidden="true"
        className="hero-kotak-fmipa inline-flex items-center rounded-[14px] bg-white px-3.5 py-0.5 text-[#0e3a9c] shadow-[0_14px_32px_-12px_rgba(9,28,71,0.38)] sm:rounded-[18px] sm:px-5 sm:py-1"
      >
        {HURUF_FMIPA.map((item, indeks) => (
          <span
            key={indeks}
            style={gayaHuruf(item.jeda, item.sudut)}
            className="hero-huruf"
          >
            <span className="inline-block transition-transform duration-200 ease-clearday hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              {item.teks}
            </span>
          </span>
        ))}
      </span>
    </h1>
  );
}
