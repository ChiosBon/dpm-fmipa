"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Anggota Parlemen", href: "/anggota-parlemen" },
  { label: "Produk Hukum", href: "/produk-hukum" },
  { label: "Pengumuman", href: "/pengumuman" },
] as const;

const CTA_ITEM = {
  label: "MIPA Mendengar",
  href: "/mipa-mendengar",
} as const;

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandMark() {
  return (
    <>
      {/* TODO: Ganti tanda cincin sementara dengan logo resmi DPM FMIPA. */}
      <span
        aria-hidden="true"
        className="clearday-ring block h-6 w-6 shrink-0 rounded-pill"
      />
      <span className="font-heading text-[19px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-on-surface sm:text-[21px] xl:text-[23px]">
        DPM FMIPA
      </span>
    </>
  );
}

function HeaderBar({
  pathname,
  menuOpen,
  onOpenMenu,
  menuTriggerRef,
}: {
  pathname: string | null;
  menuOpen: boolean;
  onOpenMenu?: () => void;
  menuTriggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const ctaActive = pathname !== null && isNavActive(pathname, CTA_ITEM.href);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-2 pt-2 md:px-6 md:pt-[14px]">
      <div className="pointer-events-auto mx-auto flex h-[60px] w-full max-w-[1120px] items-center justify-between gap-space-md rounded-pill border border-[#0b1220]/[0.06] bg-white/88 pr-2 pl-4 shadow-[0_14px_36px_-18px_rgba(18,52,120,0.32),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md md:h-16 md:bg-white/76 md:pr-2 md:pl-6 md:backdrop-blur-[20px] md:backdrop-saturate-[1.4]">
        <Link
          href="/"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-pill pr-2"
        >
          <BrandMark />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname !== null && isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-pill px-3 text-nav whitespace-nowrap transition-colors duration-150 ease-clearday active:underline active:underline-offset-4 xl:px-4 ${
                  active
                    ? "bg-surface-tray font-semibold text-on-surface"
                    : "text-on-surface-variant hover:bg-surface-tray hover:text-on-surface"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 lg:flex">
          <Link
            href={CTA_ITEM.href}
            aria-current={ctaActive ? "page" : undefined}
            className={`inline-flex h-12 items-center justify-center rounded-pill px-5 text-button whitespace-nowrap text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday ${
              ctaActive
                ? "bg-primary-pressed"
                : "bg-primary hover:bg-primary-hover active:bg-primary-pressed"
            }`}
          >
            {CTA_ITEM.label}
          </Link>
        </div>

        <button
          ref={menuTriggerRef}
          type="button"
          onClick={onOpenMenu}
          aria-expanded={menuOpen}
          aria-controls="menu-seluler"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-inverse-surface pr-4 pl-2 text-button text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed lg:hidden"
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
    </header>
  );
}

function HeaderClient() {
  const pathname = usePathname();
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const menuOpen = openForPathname === pathname;

  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuSheetRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpenForPathname(null);
    if (returnFocus) {
      requestAnimationFrame(() => {
        menuTriggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key !== "Tab" || !menuSheetRef.current) {
        return;
      }

      const focusable = menuSheetRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpenForPathname(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleViewportChange);

    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleViewportChange);
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
    };
  }, [menuOpen, closeMenu]);

  const ctaActive = isNavActive(pathname, CTA_ITEM.href);

  return (
    <>
      <HeaderBar
        pathname={pathname}
        menuOpen={menuOpen}
        onOpenMenu={() => setOpenForPathname(pathname)}
        menuTriggerRef={menuTriggerRef}
      />

      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeMenu(true);
            }
          }}
        >
          <div
            ref={menuSheetRef}
            id="menu-seluler"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="menu-sheet-enter flex h-full w-full flex-col overflow-y-auto bg-surface pr-4 pb-6 pl-6 pt-2 md:px-12 md:pt-[14px] md:pb-8"
          >
            <div className="flex h-[60px] shrink-0 items-center justify-between gap-space-md md:h-16">
              <Link
                href="/"
                onClick={() => closeMenu(false)}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-pill pr-2"
              >
                <BrandMark />
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closeMenu(true)}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-inverse-surface pr-4 pl-2 text-button text-inverse-on-surface transition-colors duration-150 ease-clearday hover:bg-inverse-surface-hover active:bg-primary-pressed"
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
                      d="M3.25 3.25L10.75 10.75M10.75 3.25L3.25 10.75"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span>Tutup</span>
              </button>
            </div>

            <nav
              aria-label="Menu navigasi seluler"
              className="mt-space-lg flex flex-1 flex-col justify-between gap-space-xl"
            >
              <ul className="flex flex-col">
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(pathname, item.href);
                  return (
                    <li
                      key={item.href}
                      className="border-b border-hairline last:border-b-0"
                    >
                      <Link
                        href={item.href}
                        onClick={() => closeMenu(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-14 items-center justify-between rounded-md px-3 font-heading text-title transition-colors duration-150 ease-clearday ${
                          active
                            ? "bg-surface-tray font-semibold text-primary"
                            : "text-on-surface hover:bg-surface-tray active:bg-surface-tray"
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-space-base">
                <Link
                  href={CTA_ITEM.href}
                  onClick={() => closeMenu(false)}
                  aria-current={ctaActive ? "page" : undefined}
                  className={`flex min-h-12 w-full items-center justify-center rounded-pill px-space-lg text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday ${
                    ctaActive
                      ? "bg-primary-pressed"
                      : "bg-primary hover:bg-primary-hover active:bg-primary-pressed"
                  }`}
                >
                  {CTA_ITEM.label}
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export function Header() {
  return (
    <>
      <a
        href="#konten"
        className="fixed top-3 left-3 z-[60] inline-flex min-h-11 -translate-y-24 items-center rounded-pill border border-hairline bg-surface-card px-space-lg text-button text-on-surface shadow-float transition-transform duration-150 ease-clearday focus:translate-y-0 motion-reduce:transition-none"
      >
        Lewati ke konten
      </a>

      {/* Suspense prevents usePathname from blocking prerendering on future dynamic routes. */}
      <Suspense fallback={<HeaderBar pathname={null} menuOpen={false} />}>
        <HeaderClient />
      </Suspense>
    </>
  );
}
