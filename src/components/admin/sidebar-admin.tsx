"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { LogoDpm } from "@/components/logo-dpm";

interface SidebarAdminProps {
  emailAdmin: string | null;
  aksiKeluar: () => Promise<void>;
}

interface ItemNavUtama {
  id: "ringkasan" | "pengumuman" | "anggota" | "produk-hukum";
  label: string;
  href: string;
}

const MENU_UTAMA: readonly ItemNavUtama[] = [
  { id: "ringkasan", label: "Ringkasan", href: "/admin" },
  { id: "pengumuman", label: "Pengumuman", href: "/admin/pengumuman" },
  { id: "anggota", label: "Anggota", href: "/admin/anggota" },
  { id: "produk-hukum", label: "Produk Hukum", href: "/admin/produk-hukum" },
];

const KUNCI_PENYIMPANAN_CIUT = "dpm-admin-sidebar-ciut";
const EVENT_CIUT_BERUBAH = "dpm-admin-sidebar-ciut-berubah";

function langgananCiut(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT_CIUT_BERUBAH, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT_CIUT_BERUBAH, onChange);
  };
}

function bacaCiutKlien(): boolean {
  try {
    return window.localStorage.getItem(KUNCI_PENYIMPANAN_CIUT) === "true";
  } catch {
    return false;
  }
}

function bacaCiutServer(): boolean {
  return false;
}

function adalahRuteAktif(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin" || pathname === "/admin/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ambilInisialEmail(email: string | null): string {
  if (!email) {
    return "AD";
  }
  const bagian = email.split("@")[0]?.replace(/[^a-zA-Z0-9]/g, "") ?? "";
  if (bagian.length >= 2) {
    return bagian.slice(0, 2).toUpperCase();
  }
  if (bagian.length === 1) {
    return `${bagian.toUpperCase()}D`;
  }
  return "AD";
}

function ambilNamaTampil(email: string | null): string {
  if (!email) {
    return "Administrator";
  }
  return email.split("@")[0] || email;
}

function IkonNav({ id }: { id: ItemNavUtama["id"] }) {
  if (id === "ringkasan") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
      </svg>
    );
  }

  if (id === "pengumuman") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M5 4.5h11.5a1.5 1.5 0 0 1 1.5 1.5v12a2 2 0 0 0 2 2H6.5A2.5 2.5 0 0 1 4 17.5V5.5a1 1 0 0 1 1-1Z" />
        <path d="M18 8.5h1.5A1.5 1.5 0 0 1 21 10v8a2 2 0 0 1-2 2" />
        <path d="M7.75 9h6.5M7.75 12.5h6.5M7.75 16h4" />
      </svg>
    );
  }

  if (id === "anggota") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="9" cy="8" r="3.5" />
        <path d="M3 19.25a6 6 0 0 1 12 0" />
        <path d="M16.25 6.2a3 3 0 0 1 0 5.6" />
        <path d="M18.25 14.3a5.25 5.25 0 0 1 2.75 4.95" />
      </svg>
    );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M14 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5L14 3.5Z" />
      <path d="M14 3.5v5h5" />
      <path d="M9 13h6M9 16.5h4" />
    </svg>
  );
}

function IkonTogglePanel() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.5 4.5v15" />
      <path d="M15.25 10l-2 2 2 2" />
    </svg>
  );
}

function IkonTabBaru() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M14 4.5h5.5V10" />
      <path d="M19.25 4.75L10.5 13.5" />
      <path d="M18.5 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2h4" />
    </svg>
  );
}

function IkonKeluar() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M10 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h4" />
      <path d="M15.5 8l4 4-4 4" />
      <path d="M19.25 12H9.5" />
    </svg>
  );
}

function TooltipRail({ teks }: { teks: string }) {
  return (
    <span
      role="tooltip"
      className="admin-tooltip-muncul pointer-events-none absolute top-1/2 left-[calc(100%+12px)] z-50 -translate-x-1 -translate-y-1/2 rounded-sm bg-inverse-surface px-3 py-1.5 text-caption font-medium whitespace-nowrap text-inverse-on-surface opacity-0 shadow-float group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
    >
      {teks}
    </span>
  );
}

export function SidebarAdmin({ emailAdmin, aksiKeluar }: SidebarAdminProps) {
  const pathname = usePathname();
  const ciut = useSyncExternalStore(
    langgananCiut,
    bacaCiutKlien,
    bacaCiutServer,
  );
  const [drawerUntukPath, setDrawerUntukPath] = useState<string | null>(null);
  const [menuAkunUntukPath, setMenuAkunUntukPath] = useState<string | null>(
    null,
  );

  const drawerTerbuka = drawerUntukPath === pathname;
  const menuAkunTerbuka = menuAkunUntukPath === pathname;

  const tombolMenuRef = useRef<HTMLButtonElement>(null);
  const tombolTutupRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const areaAkunRef = useRef<HTMLDivElement>(null);
  const idPanelAkun = useId();

  const aturCiut = useCallback((nilai: boolean) => {
    if (nilai) {
      setMenuAkunUntukPath(null);
    }
    try {
      window.localStorage.setItem(KUNCI_PENYIMPANAN_CIUT, String(nilai));
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia.
    }
    window.dispatchEvent(new Event(EVENT_CIUT_BERUBAH));
  }, []);

  useEffect(() => {
    if (!menuAkunTerbuka) {
      return;
    }
    const tanganiKlikLuar = (event: MouseEvent) => {
      if (
        areaAkunRef.current &&
        !areaAkunRef.current.contains(event.target as Node)
      ) {
        setMenuAkunUntukPath(null);
      }
    };
    const tanganiEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuAkunUntukPath(null);
      }
    };
    document.addEventListener("mousedown", tanganiKlikLuar);
    document.addEventListener("keydown", tanganiEscape);
    return () => {
      document.removeEventListener("mousedown", tanganiKlikLuar);
      document.removeEventListener("keydown", tanganiEscape);
    };
  }, [menuAkunTerbuka]);

  const tutupDrawer = useCallback((kembalikanFokus: boolean) => {
    setDrawerUntukPath(null);
    if (kembalikanFokus) {
      requestAnimationFrame(() => {
        tombolMenuRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!drawerTerbuka) {
      return;
    }

    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const fokusFrame = requestAnimationFrame(() => {
      tombolTutupRef.current?.focus();
    });

    const tanganiKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        tutupDrawer(true);
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) {
        return;
      }

      const fokusBisa = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (fokusBisa.length === 0) {
        return;
      }
      const pertama = fokusBisa[0];
      const terakhir = fokusBisa[fokusBisa.length - 1];
      if (event.shiftKey && document.activeElement === pertama) {
        event.preventDefault();
        terakhir.focus();
      } else if (!event.shiftKey && document.activeElement === terakhir) {
        event.preventDefault();
        pertama.focus();
      }
    };

    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const tanganiResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setDrawerUntukPath(null);
      }
    };

    document.addEventListener("keydown", tanganiKeyDown);
    mqDesktop.addEventListener("change", tanganiResize);

    return () => {
      cancelAnimationFrame(fokusFrame);
      document.removeEventListener("keydown", tanganiKeyDown);
      mqDesktop.removeEventListener("change", tanganiResize);
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [drawerTerbuka, tutupDrawer]);

  const inisialAkun = ambilInisialEmail(emailAdmin);
  const namaAkun = ambilNamaTampil(emailAdmin);

  function renderKontenNav(modeDrawer: boolean) {
    const adalahCiut = modeDrawer ? false : ciut;

    return (
      <>
        <div
          className={`flex shrink-0 items-center ${
            adalahCiut
              ? "flex-col gap-3 px-2.5 pt-4 pb-3"
              : "justify-between gap-2 px-4 pt-5 pb-4"
          }`}
        >
          {adalahCiut ? (
            <div className="group relative">
              <button
                type="button"
                onClick={() => aturCiut(false)}
                aria-label="Lebarkan sidebar admin"
                className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-surface-tray ring-1 ring-hairline transition-colors duration-150 ease-clearday hover:bg-tint motion-reduce:transition-none"
              >
                <LogoDpm ukuran="header" />
              </button>
              <TooltipRail teks="Lebarkan menu" />
            </div>
          ) : (
            <Link
              href="/admin"
              onClick={modeDrawer ? () => tutupDrawer(false) : undefined}
              className="flex min-w-0 items-center gap-2.5 rounded-md pr-1"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-surface-tray ring-1 ring-hairline">
                <LogoDpm ukuran="header" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-heading text-[16px] leading-tight font-semibold text-on-surface">
                  DPM FMIPA
                </span>
                <span className="block truncate text-[12px] leading-tight text-on-surface-variant">
                  Panel Admin
                </span>
              </span>
            </Link>
          )}

          {modeDrawer ? (
            <button
              ref={tombolTutupRef}
              type="button"
              onClick={() => tutupDrawer(true)}
              aria-label="Tutup menu panel admin"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-surface-tray text-on-surface transition-colors duration-150 ease-clearday hover:bg-tint hover:text-primary motion-reduce:transition-none"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" />
              </svg>
            </button>
          ) : adalahCiut ? null : (
            <button
              type="button"
              onClick={() => aturCiut(true)}
              aria-label="Ciutkan sidebar admin"
              title="Ciutkan menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-on-surface-variant transition-colors duration-150 ease-clearday hover:bg-surface-tray hover:text-on-surface motion-reduce:transition-none"
            >
              <IkonTogglePanel />
            </button>
          )}
        </div>

        <nav
          aria-label={modeDrawer ? "Menu seluler panel admin" : "Menu utama admin"}
          className={`flex-1 ${
            adalahCiut
              ? "flex flex-col items-center gap-1.5 overflow-visible px-2.5 py-2"
              : "overflow-y-auto overflow-x-hidden px-3 py-2"
          }`}
        >
          {!adalahCiut ? (
            <p className="px-3 pb-2 text-[12px] font-medium text-on-surface-variant">
              Menu
            </p>
          ) : null}

          <ul
            role="list"
            className={`list-none ${
              adalahCiut ? "flex flex-col items-center gap-2" : "space-y-1.5"
            }`}
          >
            {MENU_UTAMA.map((item) => {
              const aktif = adalahRuteAktif(pathname, item.href);

              if (adalahCiut) {
                return (
                  <li key={item.id} className="group relative flex justify-center">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-2.5 bottom-2.5 -left-2.5 w-[3px] rounded-r-full bg-primary transition-opacity duration-[320ms] ease-clearday motion-reduce:transition-none ${
                        aktif ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <Link
                      href={item.href}
                      aria-label={item.label}
                      aria-current={aktif ? "page" : undefined}
                      className={`relative flex h-11 w-11 items-center justify-center rounded-[12px] transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                        aktif
                          ? "bg-tint text-primary"
                          : "text-on-surface-variant hover:bg-surface-tray hover:text-on-surface"
                      }`}
                    >
                      <IkonNav id={item.id} />
                    </Link>
                    <TooltipRail teks={item.label} />
                  </li>
                );
              }

              return (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-2 left-0 h-7 w-[3px] rounded-r-full bg-primary transition-opacity duration-[320ms] ease-clearday motion-reduce:transition-none ${
                      aktif ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <Link
                    href={item.href}
                    aria-current={aktif ? "page" : undefined}
                    onClick={modeDrawer ? () => tutupDrawer(false) : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-[12px] px-3.5 text-[14.5px] transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                      aktif
                        ? "bg-tint/85 font-semibold text-primary"
                        : "font-medium text-on-surface-variant hover:bg-surface-tray hover:text-on-surface"
                    }`}
                  >
                    <IkonNav id={item.id} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div
            aria-hidden="true"
            className={
              adalahCiut
                ? "my-3 h-px w-8 bg-hairline"
                : "my-4 h-px w-full bg-hairline"
            }
          />

          <ul
            role="list"
            className={`list-none ${
              adalahCiut ? "flex flex-col items-center gap-2" : "space-y-1.5"
            }`}
          >
            <li className={adalahCiut ? "group relative" : undefined}>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={
                  adalahCiut ? "Lihat situs publik (buka di tab baru)" : undefined
                }
                className={
                  adalahCiut
                    ? "flex h-11 w-11 items-center justify-center rounded-[12px] text-on-surface-variant transition-colors duration-150 ease-clearday hover:bg-surface-tray hover:text-on-surface motion-reduce:transition-none"
                    : "flex min-h-11 items-center gap-3 rounded-[12px] px-3.5 text-[14.5px] font-medium text-on-surface-variant transition-colors duration-150 ease-clearday hover:bg-surface-tray hover:text-on-surface motion-reduce:transition-none"
                }
              >
                <IkonTabBaru />
                {!adalahCiut ? (
                  <>
                    <span className="truncate">Lihat situs</span>
                    <span className="sr-only"> (buka di tab baru)</span>
                  </>
                ) : null}
              </a>
              {adalahCiut ? <TooltipRail teks="Lihat situs" /> : null}
            </li>
          </ul>
        </nav>

        <div
          className={`mt-auto shrink-0 border-t border-hairline ${
            adalahCiut ? "flex justify-center px-2.5 py-3" : "p-3.5"
          }`}
        >
          <div ref={modeDrawer ? undefined : areaAkunRef} className="relative">
            {!adalahCiut && !modeDrawer && menuAkunTerbuka ? (
              <div
                id={idPanelAkun}
                className="admin-konten-masuk absolute right-0 bottom-[calc(100%+8px)] left-0 z-40 rounded-[16px] border border-hairline bg-surface-card p-3 shadow-float"
              >
                <p className="truncate text-[13px] font-semibold text-on-surface">
                  {emailAdmin ?? "Administrator"}
                </p>
                <form action={aksiKeluar} className="mt-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-error/30 bg-error-container px-4 text-label font-medium text-error transition-colors duration-150 ease-clearday hover:bg-error hover:text-on-primary motion-reduce:transition-none"
                  >
                    <IkonKeluar />
                    <span>Keluar</span>
                  </button>
                </form>
              </div>
            ) : null}

            {adalahCiut ? (
              <div className="group relative flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    aturCiut(false);
                    setMenuAkunUntukPath(pathname);
                  }}
                  aria-label="Buka profil admin"
                  className="relative flex h-11 w-11 items-center justify-center rounded-full bg-tint font-sans text-[13px] font-semibold text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-primary hover:text-on-primary motion-reduce:transition-none"
                >
                  {inisialAkun}
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-success ring-2 ring-surface-card"
                  />
                </button>
                <TooltipRail teks={emailAdmin ?? "Profil admin"} />
              </div>
            ) : modeDrawer ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 rounded-[14px] border border-hairline bg-surface p-2.5">
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint font-sans text-[12.5px] font-semibold text-[#0e3a9c]">
                    {inisialAkun}
                    <span
                      aria-hidden="true"
                      className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-surface"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-on-surface">
                      {namaAkun}
                    </span>
                    <span className="block truncate text-[12px] text-on-surface-variant">
                      {emailAdmin ?? "Sesi aktif"}
                    </span>
                  </span>
                </div>

                <form action={aksiKeluar}>
                  <button
                    type="submit"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-error/30 bg-error-container px-4 text-label font-medium text-error transition-colors duration-150 ease-clearday hover:bg-error hover:text-on-primary motion-reduce:transition-none"
                  >
                    <IkonKeluar />
                    <span>Keluar</span>
                  </button>
                </form>
              </div>
            ) : (
              <button
                type="button"
                aria-expanded={menuAkunTerbuka}
                aria-controls={idPanelAkun}
                onClick={() =>
                  setMenuAkunUntukPath((prev) =>
                    prev === pathname ? null : pathname,
                  )
                }
                className="flex min-h-12 w-full items-center gap-2.5 rounded-[14px] border border-hairline bg-surface p-2 text-left transition-colors duration-150 ease-clearday hover:border-hairline-strong hover:bg-surface-tray motion-reduce:transition-none"
              >
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint font-sans text-[12.5px] font-semibold text-[#0e3a9c]">
                  {inisialAkun}
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-surface"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-on-surface">
                    {namaAkun}
                  </span>
                  <span className="block truncate text-[12px] text-on-surface-variant">
                    Sesi aktif
                  </span>
                </span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`shrink-0 text-on-surface-variant transition-transform duration-150 ease-clearday motion-reduce:transition-none ${
                    menuAkunTerbuka ? "rotate-180" : "rotate-0"
                  }`}
                >
                  <path d="M4.5 9.5L8 6l3.5 3.5" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="sticky top-0 z-30 px-3 pt-3 lg:hidden">
        <div className="flex h-[58px] items-center justify-between gap-3 rounded-pill border border-hairline bg-white/88 pr-2 pl-3.5 shadow-[0_14px_32px_-18px_rgba(18,52,120,0.28)] backdrop-blur-md">
          <Link
            href="/admin"
            className="inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-pill pr-2"
          >
            <LogoDpm ukuran="header" prioritas />
            <span className="truncate font-heading text-[16px] font-semibold text-on-surface">
              DPM FMIPA Admin
            </span>
          </Link>

          <button
            ref={tombolMenuRef}
            type="button"
            onClick={() => setDrawerUntukPath(pathname)}
            aria-expanded={drawerTerbuka}
            aria-controls="drawer-admin-seluler"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-inverse-surface pr-4 pl-2 text-button text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed motion-reduce:transition-none"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-pill bg-surface-card text-on-surface"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.25 4.75H11.75M2.25 9.25H11.75"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>Menu</span>
          </button>
        </div>
      </div>

      {drawerTerbuka ? (
        <div
          className="fixed inset-0 z-50 flex bg-scrim lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              tutupDrawer(true);
            }
          }}
        >
          <div
            ref={drawerRef}
            id="drawer-admin-seluler"
            role="dialog"
            aria-modal="true"
            aria-label="Menu panel admin"
            className="admin-drawer-masuk flex h-full w-[min(304px,88vw)] flex-col bg-surface-card shadow-float"
          >
            {renderKontenNav(true)}
          </div>
        </div>
      ) : null}

      <aside
        aria-label="Navigasi panel admin"
        className={`hidden shrink-0 py-4 pl-4 lg:block ${
          ciut ? "w-[88px]" : "w-[272px]"
        } transition-[width] duration-[320ms] ease-clearday motion-reduce:transition-none`}
      >
        <div
          className={`sticky top-4 flex h-[calc(100dvh-32px)] flex-col rounded-[24px] border border-hairline bg-surface-card shadow-float ${
            ciut ? "w-[72px] overflow-visible" : "w-[256px] overflow-hidden"
          } transition-[width] duration-[320ms] ease-clearday motion-reduce:transition-none`}
        >
          {renderKontenNav(false)}
        </div>
      </aside>
    </>
  );
}
