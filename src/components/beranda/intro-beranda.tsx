"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface IntroBerandaProps {
  children: ReactNode;
}

const DURASI_INTRO_MS = 4300;

// Simpan status per muatan halaman penuh agar navigasi antarlaman tidak memutar ulang intro.
let sudahPutarIntro = false;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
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

export function IntroBeranda({ children }: IntroBerandaProps) {
  const [aktif, setAktif] = useState(false);

  const lembarRef = useRef<HTMLDivElement>(null);
  const tabirRef = useRef<HTMLDivElement>(null);
  const bilahProgresRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);

  const selesaikanIntro = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const lembar = lembarRef.current;
    if (lembar) {
      lembar.style.transform = "";
      lembar.style.borderRadius = "";
    }

    delete document.body.dataset.introBeranda;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setAktif(false);
  }, []);

  useEffect(() => {
    if (sudahPutarIntro) return;

    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const sudahDigulir = window.scrollY >= 40;
    const adaHash = Boolean(window.location.hash);

    if (kurangiGerak || sudahDigulir || adaHash) {
      sudahPutarIntro = true;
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

    document.body.dataset.introBeranda = "aktif";
    const elemenLembar = lembarRef.current;

    let tinggiViewport = window.innerHeight;
    let lebarViewport = window.innerWidth;
    let jarakMaks = elemenLembar
      ? Math.max(0, elemenLembar.scrollHeight - tinggiViewport)
      : 0;
    let radiusAktif = "";

    function perbaruiUkuran() {
      tinggiViewport = window.innerHeight;
      lebarViewport = window.innerWidth;
      if (elemenLembar) {
        jarakMaks = Math.max(0, elemenLembar.scrollHeight - tinggiViewport);
      }
    }

    window.addEventListener("resize", perbaruiUkuran);
    const pengamatUkuran =
      elemenLembar && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(perbaruiUkuran)
        : null;
    if (pengamatUkuran && elemenLembar) {
      pengamatUkuran.observe(elemenLembar);
    }

    function tanganiTombol(event: KeyboardEvent) {
      if (event.key === "Escape") {
        selesaikanIntro();
      }
    }

    window.addEventListener("keydown", tanganiTombol);

    let waktuMulai: number | null = null;

    function langkahAnimasi(waktuSekarang: number) {
      if (waktuMulai === null) {
        waktuMulai = waktuSekarang;
      }

      const p = Math.min(1, (waktuSekarang - waktuMulai) / DURASI_INTRO_MS);
      const lembar = lembarRef.current;

      if (lembar) {
        const sudutMaks =
          lebarViewport < 640 ? 18 : lebarViewport < 1024 ? 24 : 31;
        const skalaTerbang = lebarViewport < 640 ? 0.86 : 0.79;
        const skalaBawah = lebarViewport < 640 ? 0.82 : 0.74;

        let rotX = 0;
        let skala = 1;
        let posisiY = 0;
        let opasitasTabir = 0;

        if (p <= 0.14) {
          // Tahap 1: Memiringkan laman ke ruang 3D sebelum terbang turun.
          const u = easeInOutCubic(p / 0.14);
          rotX = lerp(0, sudutMaks, u);
          skala = lerp(1, skalaTerbang, u);
          posisiY = lerp(0, -jarakMaks * 0.05, u);
          opasitasTabir = lerp(0, 1, u);
        } else if (p <= 0.62) {
          // Tahap 2: Menjelajahi seluruh seksi Beranda dari atas hingga bawah.
          const u = easeInOutCubic((p - 0.14) / 0.48);
          rotX = lerp(sudutMaks, sudutMaks * 0.84, u);
          skala = lerp(skalaTerbang, skalaTerbang - 0.02, u);
          posisiY = lerp(-jarakMaks * 0.05, -jarakMaks, u);
          opasitasTabir = 1;
        } else if (p <= 0.74) {
          // Tahap 3: Meluruskan sudut di bagian bawah (MIPA Mendengar) sejenak.
          const u = easeOutCubic((p - 0.62) / 0.12);
          rotX = lerp(sudutMaks * 0.84, 0, u);
          skala = lerp(skalaTerbang - 0.02, skalaBawah, u);
          posisiY = -jarakMaks;
          opasitasTabir = 1;
        } else {
          // Tahap 4: Kembali cepat ke puncak dan mengembang penuh menjadi Hero interaktif.
          const uGulir = Math.min(1, (p - 0.74) / 0.16);
          posisiY = p <= 0.9 ? lerp(-jarakMaks, 0, easeInOutCubic(uGulir)) : 0;

          const uKembang = easeOutQuart((p - 0.74) / 0.26);
          skala = lerp(skalaBawah, 1, uKembang);
          rotX = 0;
          opasitasTabir =
            p > 0.84 ? lerp(1, 0, easeOutCubic((p - 0.84) / 0.16)) : 1;
        }

        lembar.style.transform = `scale(${skala.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) translate3d(0, ${posisiY.toFixed(1)}px, 0)`;

        const targetRadius = p > 0.02 && p < 0.9 ? "24px" : "0px";
        if (targetRadius !== radiusAktif) {
          radiusAktif = targetRadius;
          lembar.style.borderRadius = targetRadius;
        }

        if (tabirRef.current) {
          tabirRef.current.style.opacity = opasitasTabir.toFixed(3);
        }
        if (bilahProgresRef.current) {
          bilahProgresRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(langkahAnimasi);
      } else {
        selesaikanIntro();
      }
    }

    rafRef.current = requestAnimationFrame(langkahAnimasi);

    return () => {
      window.removeEventListener("keydown", tanganiTombol);
      window.removeEventListener("resize", perbaruiUkuran);
      pengamatUkuran?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (elemenLembar) {
        elemenLembar.style.transform = "";
        elemenLembar.style.borderRadius = "";
      }
      delete document.body.dataset.introBeranda;
    };
  }, [aktif, selesaikanIntro]);

  // Pertahankan struktur dua div pembungkus agar React tidak melepas dan memasang ulang children saat selesai.
  return (
    <div
      className={
        aktif
          ? "intro-beranda-panggung fixed inset-0 z-50 overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#ffffff_0%,#eef3fb_100%)]"
          : undefined
      }
    >
      <div
        ref={lembarRef}
        className={
          aktif
            ? "intro-beranda-lembar relative mx-auto w-full overflow-hidden bg-surface pt-[76px] shadow-[0_32px_80px_-24px_rgba(18,52,120,0.28)] md:pt-[94px]"
            : "w-full"
        }
      >
        {children}
      </div>

      {aktif && (
        <>
          <div
            ref={tabirRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[55] bg-[linear-gradient(180deg,rgba(240,245,252,0.72)_0%,rgba(240,245,252,0)_16%,rgba(240,245,252,0)_84%,rgba(240,245,252,0.82)_100%)] opacity-0"
          />

          <button
            type="button"
            onClick={selesaikanIntro}
            className="fixed right-4 bottom-4 z-[60] inline-flex min-h-11 items-center gap-2.5 overflow-hidden rounded-pill bg-[#0b1220]/90 px-5 py-2.5 text-[13.5px] font-medium text-white shadow-[0_14px_32px_-12px_rgba(11,18,32,0.45)] backdrop-blur-sm transition-colors duration-150 ease-clearday hover:bg-[#1b2740] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:right-6 sm:bottom-6"
          >
            <span>Lewati intro</span>
            <span
              ref={bilahProgresRef}
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-primary"
            />
          </button>
        </>
      )}
    </div>
  );
}
