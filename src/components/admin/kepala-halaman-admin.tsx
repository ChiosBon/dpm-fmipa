import Link from "next/link";
import type { ReactNode } from "react";

export interface ItemJejakAdmin {
  label: string;
  href?: string;
}

interface KepalaHalamanAdminProps {
  judul: string;
  judulAksen?: string;
  deskripsi: string;
  jejak?: readonly ItemJejakAdmin[];
  aksi?: ReactNode;
}

export function KepalaHalamanAdmin({
  judul,
  judulAksen,
  deskripsi,
  jejak,
  aksi,
}: KepalaHalamanAdminProps) {
  return (
    <div className="border-b border-hairline pb-space-lg">
      {jejak && jejak.length > 0 ? (
        <nav aria-label="Jejak navigasi" className="mb-space-sm">
          <ol className="flex flex-wrap items-center gap-1.5 text-caption text-on-surface-variant">
            {jejak.map((item, indeks) => {
              const terakhir = indeks === jejak.length - 1;
              return (
                <li
                  key={`${item.label}-${indeks}`}
                  className="inline-flex items-center gap-1.5"
                >
                  {indeks > 0 ? (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-on-surface-variant/70"
                    >
                      <path d="M6 3.75L10.25 8L6 12.25" />
                    </svg>
                  ) : null}

                  {item.href && !terakhir ? (
                    <Link
                      href={item.href}
                      className="rounded-xs px-1 py-0.5 transition-colors duration-150 ease-clearday hover:bg-surface-tray hover:text-on-surface motion-reduce:transition-none"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={terakhir ? "page" : undefined}
                      className={
                        terakhir
                          ? "font-medium text-on-surface"
                          : "text-on-surface-variant"
                      }
                    >
                      {item.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}

      <div className="flex flex-col gap-space-base sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-heading text-headline text-on-surface">
            {judul}
            {judulAksen ? (
              <>
                {" "}
                <span className="whitespace-nowrap text-primary">
                  {judulAksen}
                </span>
              </>
            ) : null}
          </h1>
          <p className="mt-space-xs max-w-[62ch] text-body text-on-surface-variant sm:text-body-lg">
            {deskripsi}
          </p>
        </div>

        {aksi ? <div className="shrink-0">{aksi}</div> : null}
      </div>
    </div>
  );
}
