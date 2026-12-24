import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { keluarAdmin } from "@/app/admin/(panel)/actions";
import { SidebarAdmin } from "@/components/admin/sidebar-admin";
import { pastikanAdmin } from "@/lib/auth";

function KerangkaPanelAdmin() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[100dvh] flex-1 flex-col bg-surface lg:flex-row"
    >
      <span className="sr-only">Memeriksa sesi admin...</span>

      <div aria-hidden="true" className="px-3 pt-3 lg:hidden">
        <div className="h-[58px] w-full rounded-pill border border-hairline bg-surface-card motion-safe:animate-pulse" />
      </div>

      <div
        aria-hidden="true"
        className="hidden w-[272px] shrink-0 py-4 pl-4 lg:block"
      >
        <div className="flex h-[calc(100dvh-32px)] w-[256px] flex-col rounded-[24px] border border-hairline bg-surface-card p-4 shadow-float">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-[12px] bg-surface-tray motion-safe:animate-pulse" />
            <div className="space-y-1.5">
              <div className="h-4 w-24 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
              <div className="h-3 w-16 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
            </div>
          </div>
          <div className="mt-8 space-y-2">
            {Array.from({ length: 4 }).map((_, indeks) => (
              <div
                key={indeks}
                className="h-11 w-full rounded-[12px] bg-surface-tray motion-safe:animate-pulse"
              />
            ))}
          </div>
          <div className="mt-auto">
            <div className="h-12 w-full rounded-[14px] bg-surface-tray motion-safe:animate-pulse" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="min-w-0 flex-1 px-space-base py-space-xl sm:px-space-lg md:px-space-xl lg:py-space-xxl"
      >
        <div className="mx-auto w-full max-w-[1040px] space-y-space-lg">
          <div className="h-16 w-64 rounded-xs bg-surface-tray motion-safe:animate-pulse" />
          <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, indeks) => (
              <div
                key={indeks}
                className="h-36 rounded-xl bg-surface-tray p-1.5 motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function PengawalPanelAdmin({ children }: { children: ReactNode }) {
  // Baca sesi di dalam Suspense agar kompatibel dengan cacheComponents dan tidak pernah ter-cache publik.
  await connection();
  const pengguna = await pastikanAdmin();

  return (
    <div className="flex min-h-[100dvh] flex-1 flex-col bg-surface lg:flex-row">
      <SidebarAdmin
        emailAdmin={pengguna.email ?? null}
        aksiKeluar={keluarAdmin}
      />

      <main
        id="konten"
        tabIndex={-1}
        className="min-w-0 flex-1 px-space-base py-space-xl sm:px-space-lg md:px-space-xl lg:py-space-xxl"
      >
        <div className="mx-auto w-full max-w-[1040px]">{children}</div>
      </main>
    </div>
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
