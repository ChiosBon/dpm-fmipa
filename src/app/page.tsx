"use client";

import { useState } from "react";

// TODO: Ganti halaman uji token ini dengan halaman Beranda DPM FMIPA pada tahap berikutnya.
export default function Home() {
  const [tested, setTested] = useState(false);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-container flex-col items-center justify-center gap-space-lg px-space-lg py-space-xxxl text-center md:min-h-[calc(100dvh-94px)]">
      <h1 className="font-heading text-display text-on-surface">
        DPM <span className="whitespace-nowrap text-primary">FMIPA</span>
      </h1>

      <button
        type="button"
        aria-pressed={tested}
        onClick={() => setTested((prev) => !prev)}
        className="inline-flex min-h-12 w-full max-w-xs items-center justify-center rounded-pill bg-primary px-space-lg text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed disabled:bg-surface-tray disabled:text-on-surface-variant disabled:shadow-none sm:w-auto"
      >
        {tested ? "Token Utama Aktif" : "Uji Tombol Utama"}
      </button>

      <p
        role="status"
        aria-live="polite"
        className="min-h-6 text-caption text-on-surface-variant"
      >
        {tested ? "Fondasi font dan token Clearday terpasang." : ""}
      </p>
    </div>
  );
}
