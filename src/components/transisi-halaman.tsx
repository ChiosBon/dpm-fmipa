"use client";

import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

function TransisiHalamanIsi({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ruteSebelumnyaRef = useRef<string | null>(null);
  const wadahRef = useRef<HTMLDivElement>(null);
  const [sapuId, setSapuId] = useState(0);

  useEffect(() => {
    if (ruteSebelumnyaRef.current === null) {
      ruteSebelumnyaRef.current = pathname;
      return;
    }
    if (ruteSebelumnyaRef.current === pathname) {
      return;
    }
    ruteSebelumnyaRef.current = pathname;

    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (kurangiGerak) {
      return;
    }

    const kelas =
      pathname === "/" ? "transisi-halaman-pudar" : "transisi-halaman-masuk";

    const frame = requestAnimationFrame(() => {
      setSapuId((id) => id + 1);
      const el = wadahRef.current;
      if (!el) {
        return;
      }
      el.classList.remove("transisi-halaman-masuk", "transisi-halaman-pudar");
      void el.offsetWidth;
      el.classList.add(kelas);
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  function bersihkanKelasTransisi(event: React.AnimationEvent<HTMLDivElement>) {
    if (event.target !== wadahRef.current) {
      return;
    }
    const el = wadahRef.current;
    if (!el) {
      return;
    }
    el.classList.remove("transisi-halaman-masuk", "transisi-halaman-pudar");
  }

  return (
    <>
      {sapuId > 0 ? (
        <span
          key={sapuId}
          aria-hidden="true"
          className="garis-pindah-halaman pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2.5px] origin-left bg-[linear-gradient(90deg,#1257e3_0%,#4a90ea_70%,#93c5fd_100%)]"
        />
      ) : null}

      <div ref={wadahRef} onAnimationEnd={bersihkanKelasTransisi}>
        {children}
      </div>
    </>
  );
}

export function TransisiHalaman({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <TransisiHalamanIsi>{children}</TransisiHalamanIsi>
    </Suspense>
  );
}
