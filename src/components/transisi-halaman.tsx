"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const TransisiRuteAktifContext = createContext(false);

let sudahHidratasi = false;

export function TransisiHalaman({ children }: { children: ReactNode }) {
  const indukSedangAktif = useContext(TransisiRuteAktifContext);
  const [aktif, setAktif] = useState(
    () =>
      !indukSedangAktif &&
      sudahHidratasi &&
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    sudahHidratasi = true;
    if (!aktif) {
      return;
    }

    const timer = window.setTimeout(() => {
      setAktif(false);
    }, 540);

    return () => window.clearTimeout(timer);
  }, [aktif]);

  return (
    <TransisiRuteAktifContext.Provider value={indukSedangAktif || aktif}>
      {aktif ? (
        <span
          aria-hidden="true"
          className="garis-pindah-halaman pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-[linear-gradient(90deg,#1257e3_0%,#4a90ea_70%,#93c5fd_100%)]"
        />
      ) : null}

      <div className={aktif ? "transisi-rute-aktif" : undefined}>
        {children}
      </div>
    </TransisiRuteAktifContext.Provider>
  );
}
