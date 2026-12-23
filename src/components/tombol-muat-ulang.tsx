"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function TombolMuatUlang({
  className = "mt-space-sm",
}: {
  className?: string;
} = {}) {
  const router = useRouter();
  const [sedangMuat, setSedangMuat] = useState(false);

  function tanganiMuatUlang() {
    if (sedangMuat) {
      return;
    }
    setSedangMuat(true);
    try {
      router.refresh();
    } catch {
      window.location.reload();
      return;
    }
    window.setTimeout(() => {
      setSedangMuat(false);
    }, 1200);
  }

  return (
    <button
      type="button"
      onClick={tanganiMuatUlang}
      disabled={sedangMuat}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-[#fecdca] bg-surface-card px-5 text-button font-medium text-[#b42318] transition-colors duration-150 ease-clearday hover:bg-[#fef3f2] active:bg-[#fee4e2] disabled:opacity-70 motion-reduce:transition-none ${className}`.trim()}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={sedangMuat ? "motion-safe:animate-spin" : undefined}
      >
        <path d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6" />
        <path d="M16.5 3.75v3.5H13" />
      </svg>
      <span>{sedangMuat ? "Memuat ulang..." : "Muat ulang halaman"}</span>
    </button>
  );
}
