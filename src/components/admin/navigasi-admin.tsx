"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const MENU_MODUL_ADMIN = [
  { label: "Ringkasan", href: "/admin" },
  { label: "Pengumuman", href: "/admin/pengumuman" },
  { label: "Anggota", href: "/admin/anggota" },
  { label: "Produk Hukum", href: "/admin/produk-hukum" },
] as const;

function adalahRuteAktif(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin" || pathname === "/admin/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BarisNavigasiAdmin({
  pathname,
}: {
  pathname: string | null;
}) {
  return (
    <div className="border-t border-hairline">
      <nav
        aria-label="Menu modul admin"
        className="mx-auto w-full max-w-container px-space-base py-space-sm sm:px-space-lg md:px-space-xl"
      >
        <ul
          role="list"
          className="flex list-none flex-wrap items-center gap-space-sm"
        >
          {MENU_MODUL_ADMIN.map((item) => {
            const aktif = pathname !== null && adalahRuteAktif(pathname, item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={aktif ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-pill border px-4 text-nav transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                    aktif
                      ? "border-primary/25 bg-tint font-semibold text-primary"
                      : "border-transparent text-on-surface-variant hover:bg-surface-tray hover:text-on-surface active:border-hairline-strong"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function NavigasiAdminClient() {
  const pathname = usePathname();
  return <BarisNavigasiAdmin pathname={pathname} />;
}

export function NavigasiAdmin() {
  return (
    <Suspense fallback={<BarisNavigasiAdmin pathname={null} />}>
      <NavigasiAdminClient />
    </Suspense>
  );
}
