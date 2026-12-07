import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { keluarAdmin } from "@/app/admin/(panel)/actions";
import { NavigasiAdmin } from "@/components/admin/navigasi-admin";
import { pastikanAdmin } from "@/lib/auth";

function KerangkaPanelAdmin() {
  return (
    <div role="status" aria-live="polite" className="flex flex-1 flex-col">
      <span className="sr-only">Memeriksa sesi admin...</span>
      <div aria-hidden="true" className="border-b border-hairline bg-surface-card">
        <div className="mx-auto flex h-16 w-full max-w-container items-center justify-between px-space-base sm:px-space-lg md:px-space-xl">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-5 w-36 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          </div>
          <div className="flex items-center gap-space-sm">
            <div className="h-11 w-24 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-20 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
        <div className="border-t border-hairline">
          <div className="mx-auto flex w-full max-w-container items-center gap-space-sm px-space-base py-space-sm sm:px-space-lg md:px-space-xl">
            <div className="h-11 w-28 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-32 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-24 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
            <div className="h-11 w-32 rounded-pill bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="mx-auto w-full max-w-container flex-1 px-space-base py-space-xl sm:px-space-lg md:px-space-xl md:py-space-xxl"
      >
        <div className="h-9 w-48 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
        <div className="mt-space-sm h-5 w-80 max-w-full rounded-xs bg-surface-tray motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

async function PengawalPanelAdmin({ children }: { children: ReactNode }) {
  // Baca sesi di dalam Suspense agar kompatibel dengan cacheComponents dan tidak pernah ter-cache publik.
  await connection();
  await pastikanAdmin();

  return (
    <>
      <header className="border-b border-hairline bg-surface-card">
        <div className="mx-auto flex min-h-16 w-full max-w-container flex-wrap items-center justify-between gap-space-sm px-space-base py-space-sm sm:px-space-lg md:px-space-xl">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="clearday-ring block h-6 w-6 shrink-0 rounded-pill"
            />
            <span className="font-heading text-title-sm text-on-surface">
              DPM FMIPA Admin
            </span>
          </div>

          <div className="flex items-center gap-space-sm">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
            >
              <span>Lihat situs</span>
              <span className="sr-only"> (buka di tab baru)</span>
            </a>

            <form action={keluarAdmin}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-pill bg-inverse-surface px-4 text-label text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed motion-reduce:transition-none"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        <NavigasiAdmin />
      </header>

      <main
        id="konten"
        tabIndex={-1}
        className="mx-auto w-full max-w-container flex-1 px-space-base py-space-xl sm:px-space-lg md:px-space-xl md:py-space-xxl"
      >
        {children}
      </main>
    </>
  );
}

export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <a
        href="#konten"
        className="fixed top-3 left-3 z-[60] inline-flex min-h-11 -translate-y-24 items-center rounded-pill border border-hairline bg-surface-card px-space-lg text-button text-on-surface shadow-float transition-transform duration-150 ease-clearday focus:translate-y-0 motion-reduce:transition-none"
      >
        Lewati ke konten
      </a>

      <Suspense fallback={<KerangkaPanelAdmin />}>
        <PengawalPanelAdmin>{children}</PengawalPanelAdmin>
      </Suspense>
    </>
  );
}
