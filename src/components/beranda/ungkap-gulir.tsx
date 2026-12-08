"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface UngkapGulirProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

export function UngkapGulir({
  children,
  delayMs = 0,
  className = "",
}: UngkapGulirProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemen = ref.current;
    if (!elemen) return;

    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const sudahDiLayar =
      elemen.getBoundingClientRect().top < window.innerHeight * 0.94;

    if (kurangiGerak || sudahDiLayar) {
      elemen.dataset.tampil = "true";
      return;
    }

    elemen.dataset.tampil = "false";

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          elemen.dataset.tampil = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(elemen);
    return () => observer.disconnect();
  }, []);

  const gaya =
    delayMs > 0
      ? ({ "--jeda-ungkap": `${delayMs}ms` } as CSSProperties)
      : undefined;

  return (
    <div
      ref={ref}
      data-tampil="true"
      style={gaya}
      className={`ungkap-gulir ${className}`.trim()}
    >
      {children}
    </div>
  );
}
