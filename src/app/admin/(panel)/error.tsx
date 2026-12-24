"use client";

import Link from "next/link";

export default function AdminPanelError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <section
      aria-labelledby="judul-galat-admin"
      className="mx-auto flex w-full max-w-[640px] flex-col items-center rounded-xl bg-surface-tray p-2 text-center"
    >
      <div className="flex w-full flex-col items-center rounded-lg border border-hairline bg-surface-card p-space-xl sm:p-space-xxl">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-error-container px-3.5 font-sans text-label font-semibold text-error">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" />
          </svg>
          <span>Terjadi kendala</span>
        </span>

        <h1
          id="judul-galat-admin"
          className="mt-space-base font-heading text-title text-on-surface"
        >
          Halaman admin belum dapat dimuat
        </h1>

        <p className="mt-space-sm max-w-[460px] text-body text-on-surface-variant">
          Terjadi gangguan sementara saat memproses halaman ini. Silakan coba
          lagi atau kembali ke ringkasan panel admin.
        </p>

        <div className="mt-space-xl flex flex-wrap items-center justify-center gap-space-md">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
          >
            Coba lagi
          </button>

          <Link
            href="/admin"
            className="inline-flex min-h-12 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
          >
            Kembali ke Ringkasan
          </Link>
        </div>
      </div>
    </section>
  );
}
