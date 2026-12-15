"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TeksHeroInteraktif } from "./teks-hero-interaktif";

interface IntroBerandaProps {
  children: ReactNode;
}

const DURASI_INTRO_MS = 2200;
const DURASI_AKHIR_MS = 1350;

// Simpan status per muatan halaman penuh agar navigasi antarlaman tidak memutar ulang intro.
let sudahPutarIntro = false;

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function lerp(awal: number, akhir: number, t: number): number {
  return awal + (akhir - awal) * t;
}

function ukurLebarScrollbar(): number {
  const kotak = document.createElement("div");
  kotak.style.cssText =
    "position:fixed;top:-9999px;width:100px;height:100px;overflow:scroll;visibility:hidden;";
  document.body.appendChild(kotak);
  const lebar = kotak.offsetWidth - kotak.clientWidth;
  kotak.remove();
  return Math.max(0, lebar);
}

export function IntroBeranda({ children }: IntroBerandaProps) {
  const [aktif, setAktif] = useState(false);

  const wadahRef = useRef<HTMLDivElement>(null);
  const buramRef = useRef<HTMLDivElement>(null);
  const sorotanRef = useRef<HTMLDivElement>(null);
  const garisSorotanRef = useRef<HTMLSpanElement>(null);
  const bilahProgresRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const selesaiTimerRef = useRef<number | null>(null);

  const selesaikanIntro = useCallback((dilewati = false) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (selesaiTimerRef.current !== null) {
      window.clearTimeout(selesaiTimerRef.current);
      selesaiTimerRef.current = null;
    }

    const akar = document.documentElement;
    akar.style.removeProperty("--lebar-scrollbar-intro");

    if (dilewati) {
      delete akar.dataset.introBeranda;
    } else {
      akar.dataset.introBeranda = "selesai";
      selesaiTimerRef.current = window.setTimeout(() => {
        if (akar.dataset.introBeranda === "selesai") {
          delete akar.dataset.introBeranda;
        }
        selesaiTimerRef.current = null;
      }, DURASI_AKHIR_MS);
    }

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setAktif(false);
  }, []);

  useEffect(() => {
    return () => {
      if (selesaiTimerRef.current !== null) {
        window.clearTimeout(selesaiTimerRef.current);
        selesaiTimerRef.current = null;
      }
      const akar = document.documentElement;
      // Pertahankan status "siap" saat remount Strict Mode di "/"; bersihkan saat keluar rute atau selesai.
      if (
        akar.dataset.introBeranda !== "siap" ||
        window.location.pathname !== "/"
      ) {
        delete akar.dataset.introBeranda;
        akar.style.removeProperty("--lebar-scrollbar-intro");
      }
    };
  }, []);

  useEffect(() => {
    const akar = document.documentElement;
    const dariPraIntro = akar.dataset.introBeranda === "siap";

    if (sudahPutarIntro) {
      if (dariPraIntro) {
        delete akar.dataset.introBeranda;
      }
      return;
    }

    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const sudahDigulir = window.scrollY >= 40;
    const adaHash = Boolean(window.location.hash);

    if (!dariPraIntro || kurangiGerak || sudahDigulir || adaHash) {
      sudahPutarIntro = true;
      if (dariPraIntro) {
        delete akar.dataset.introBeranda;
      }
      return;
    }

    const idFrame = requestAnimationFrame(() => {
      if (sudahPutarIntro) return;
      sudahPutarIntro = true;
      setAktif(true);
    });

    return () => {
      cancelAnimationFrame(idFrame);
    };
  }, []);

  useEffect(() => {
    if (!aktif) return;

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    const akar = document.documentElement;
    const lebarScrollbar = ukurLebarScrollbar();
    akar.style.setProperty("--lebar-scrollbar-intro", `${lebarScrollbar}px`);
    akar.dataset.introBeranda = "aktif";

    const elemenWadah = wadahRef.current;

    let deltaXSorotan = 0;
    let deltaYSorotan = 0;
    let blurTerakhir = 18;
    let dibatalkan = false;

    function perbaruiUkuran() {
      const heroUtama =
        elemenWadah?.querySelector<HTMLElement>("[data-hero-utama]");
      const sorotan = sorotanRef.current;
      if (heroUtama && sorotan && heroUtama.offsetHeight > 0) {
        const rectHero = heroUtama.getBoundingClientRect();
        const tengahHeroX = rectHero.left + rectHero.width / 2;
        const tengahHeroY = rectHero.top + rectHero.height / 2;
        deltaXSorotan = tengahHeroX - sorotan.offsetWidth / 2;
        deltaYSorotan = tengahHeroY - sorotan.offsetHeight / 2;
      } else {
        deltaXSorotan = 0;
        deltaYSorotan = 0;
      }
    }

    function aturBuram(nilaiOpasitas: number, radiusPx: number) {
      const buram = buramRef.current;
      if (!buram) return;
      buram.style.opacity = nilaiOpasitas.toFixed(3);
      const radiusBulat = Math.round(radiusPx * 2) / 2;
      if (radiusBulat !== blurTerakhir) {
        blurTerakhir = radiusBulat;
        const nilaiFilter =
          radiusBulat > 0 ? `blur(${radiusBulat}px) saturate(1.12)` : "none";
        buram.style.backdropFilter = nilaiFilter;
        (
          buram.style as CSSStyleDeclaration & {
            webkitBackdropFilter?: string;
          }
        ).webkitBackdropFilter = nilaiFilter;
      }
    }

    perbaruiUkuran();

    window.addEventListener("resize", perbaruiUkuran);
    const heroUtamaAwal =
      elemenWadah?.querySelector<HTMLElement>("[data-hero-utama]");
    const pengamatUkuran =
      heroUtamaAwal && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(perbaruiUkuran)
        : null;
    if (pengamatUkuran && heroUtamaAwal) {
      pengamatUkuran.observe(heroUtamaAwal);
    }

    if ("fonts" in document) {
      document.fonts.ready.then(() => {
        if (!dibatalkan) {
          perbaruiUkuran();
        }
      });
    }

    function tanganiTombol(event: KeyboardEvent) {
      if (event.key === "Escape") {
        selesaikanIntro(true);
      }
    }

    window.addEventListener("keydown", tanganiTombol);

    let waktuMulai: number | null = null;

    function langkahAnimasi(waktuSekarang: number) {
      if (waktuMulai === null) {
        waktuMulai = waktuSekarang;
      }

      const p = Math.min(1, (waktuSekarang - waktuMulai) / DURASI_INTRO_MS);

      if (p <= 0.54) {
        // Tahap 1: Latar Hero tetap buram sejak frame pertama di belakang sorotan DPM FMIPA.
        aturBuram(1, 18);
      } else {
        // Tahap 2: Latar perlahan kembali jernih seiring tajuk DPM FMIPA mendarat ke Hero.
        const uJernih = easeInOutSine(Math.min(1, (p - 0.54) / 0.44));
        aturBuram(1 - uJernih, (1 - uJernih) * 18);
      }

      const sorotan = sorotanRef.current;
      const garis = garisSorotanRef.current;
      if (sorotan && garis) {
        if (p <= 0.3) {
          const uMasuk = easeOutQuart(p / 0.3);
          const uGaris = Math.max(0, Math.min(1, (p - 0.14) / 0.26));
          sorotan.style.opacity = uMasuk.toFixed(3);
          sorotan.style.transform = `translate3d(0, ${lerp(20, 0, uMasuk).toFixed(2)}px, 0) scale(${lerp(0.94, 1.05, uMasuk).toFixed(4)})`;
          garis.style.transform = `scaleX(${easeInOutCubic(uGaris).toFixed(4)})`;
        } else if (p <= 0.52) {
          const uGaris = Math.min(1, (p - 0.14) / 0.26);
          sorotan.style.opacity = "1";
          sorotan.style.transform = "translate3d(0, 0px, 0) scale(1.05)";
          garis.style.transform = `scaleX(${easeInOutCubic(uGaris).toFixed(4)})`;
        } else {
          // Tajuk tetap utuh dan meluncur langsung ke posisi utama Hero.
          const uMendarat = easeInOutCubic(Math.min(1, (p - 0.52) / 0.44));
          sorotan.style.opacity = "1";
          sorotan.style.transform = `translate3d(${lerp(0, deltaXSorotan, uMendarat).toFixed(2)}px, ${lerp(0, deltaYSorotan, uMendarat).toFixed(2)}px, 0) scale(${lerp(1.05, 1, uMendarat).toFixed(4)})`;
          garis.style.transform = "scaleX(1)";
        }
      }

      if (bilahProgresRef.current) {
        bilahProgresRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(langkahAnimasi);
      } else {
        selesaikanIntro(false);
      }
    }

    rafRef.current = requestAnimationFrame(langkahAnimasi);

    return () => {
      dibatalkan = true;
      window.removeEventListener("keydown", tanganiTombol);
      window.removeEventListener("resize", perbaruiUkuran);
      pengamatUkuran?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      akar.style.removeProperty("--lebar-scrollbar-intro");
      if (akar.dataset.introBeranda === "aktif") {
        delete akar.dataset.introBeranda;
      }
    };
  }, [aktif, selesaikanIntro]);

  return (
    <>
      <div ref={wadahRef} className="w-full">
        {children}
      </div>

      {aktif && (
        <>
          <div
            ref={buramRef}
            data-intro-buram="true"
            aria-hidden="true"
            style={{
              opacity: 1,
              backdropFilter: "blur(18px) saturate(1.12)",
              WebkitBackdropFilter: "blur(18px) saturate(1.12)",
            }}
            className="pointer-events-none fixed inset-0 z-[55] bg-[radial-gradient(circle_at_50%_48%,rgba(9,24,62,0.65)_0%,rgba(12,34,88,0.52)_64%,rgba(9,24,62,0.62)_100%)]"
          />

          <div
            ref={sorotanRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 right-[var(--lebar-scrollbar-intro,0px)] bottom-0 left-0 z-[56] flex items-center justify-center opacity-0 will-change-transform"
          >
            <div className="mx-auto flex w-full max-w-container flex-col items-center px-space-lg text-center md:px-space-xl">
              <TeksHeroInteraktif garisRef={garisSorotanRef} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => selesaikanIntro(true)}
            className="fixed right-4 bottom-4 z-[60] inline-flex min-h-11 items-center gap-2.5 overflow-hidden rounded-pill bg-[#0b1220]/90 px-5 py-2.5 text-[13.5px] font-medium text-white shadow-[0_14px_32px_-12px_rgba(11,18,32,0.45)] backdrop-blur-sm transition-colors duration-150 ease-clearday hover:bg-[#1b2740] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:right-6 sm:bottom-6"
          >
            <span>Lewati intro</span>
            <span
              ref={bilahProgresRef}
              aria-hidden="true"
              style={{ transform: "scaleX(0)" }}
              className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-primary"
            />
          </button>
        </>
      )}
    </>
  );
}
