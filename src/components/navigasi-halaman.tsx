import Link from "next/link";

interface NavigasiHalamanProps {
  halamanSaatIni: number;
  totalHalaman: number;
  dasarPath: string;
  namaParam?: string;
  paramTambahan?: Record<string, string | undefined>;
}

type ItemHalaman = number | "elipsis-kiri" | "elipsis-kanan";

function buatDaftarHalaman(
  halamanSaatIni: number,
  totalHalaman: number,
): ItemHalaman[] {
  if (totalHalaman <= 7) {
    return Array.from({ length: totalHalaman }, (_, indeks) => indeks + 1);
  }

  const item: ItemHalaman[] = [1];
  const awal = Math.max(2, Math.min(halamanSaatIni - 1, totalHalaman - 3));
  const akhir = Math.min(totalHalaman - 1, Math.max(halamanSaatIni + 1, 4));

  if (awal > 2) {
    item.push("elipsis-kiri");
  }

  for (let nomor = awal; nomor <= akhir; nomor += 1) {
    item.push(nomor);
  }

  if (akhir < totalHalaman - 1) {
    item.push("elipsis-kanan");
  }

  item.push(totalHalaman);
  return item;
}

export function NavigasiHalaman({
  halamanSaatIni,
  totalHalaman,
  dasarPath,
  namaParam = "halaman",
  paramTambahan,
}: NavigasiHalamanProps) {
  if (totalHalaman <= 1) {
    return null;
  }

  const aktif = Math.min(Math.max(1, halamanSaatIni), totalHalaman);
  const daftarItem = buatDaftarHalaman(aktif, totalHalaman);

  function buatHref(nomor: number): string {
    const query = new URLSearchParams();

    if (paramTambahan) {
      for (const [kunci, nilai] of Object.entries(paramTambahan)) {
        if (kunci !== namaParam && nilai) {
          query.set(kunci, nilai);
        }
      }
    }

    if (nomor > 1) {
      query.set(namaParam, String(nomor));
    }

    const teksQuery = query.toString();
    return teksQuery ? `${dasarPath}?${teksQuery}` : dasarPath;
  }

  const adaSebelumnya = aktif > 1;
  const adaBerikutnya = aktif < totalHalaman;

  return (
    <nav
      aria-label="Navigasi halaman"
      className="mt-space-xl flex flex-col items-center gap-space-base md:mt-space-xxl"
    >
      <p className="font-sans text-label tabular-nums lining-nums text-on-surface-variant">
        Halaman {aktif} dari {totalHalaman}
      </p>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-space-sm">
        {adaSebelumnya ? (
          <Link
            href={buatHref(aktif - 1)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 3.75L5.75 8L10 12.25" />
            </svg>
            <span>Sebelumnya</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill bg-surface-tray px-4 text-label text-on-surface-variant"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 3.75L5.75 8L10 12.25" />
            </svg>
            <span>Sebelumnya</span>
          </span>
        )}

        <ul
          role="list"
          className="flex flex-wrap items-center justify-center gap-space-xs sm:gap-space-sm"
        >
          {daftarItem.map((item) => {
            if (item === "elipsis-kiri" || item === "elipsis-kanan") {
              return (
                <li key={item}>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 min-w-8 items-center justify-center font-sans text-label text-on-surface-variant"
                  >
                    ...
                  </span>
                </li>
              );
            }

            const adalahAktif = item === aktif;
            return (
              <li key={item}>
                {adalahAktif ? (
                  <span
                    aria-current="page"
                    className="inline-flex h-11 min-w-11 items-center justify-center rounded-pill border border-primary/25 bg-tint px-3.5 font-sans text-label font-semibold tabular-nums lining-nums text-primary"
                  >
                    {item}
                  </span>
                ) : (
                  <Link
                    href={buatHref(item)}
                    aria-label={`Halaman ${item}`}
                    className="inline-flex h-11 min-w-11 items-center justify-center rounded-pill border border-transparent bg-surface-tray px-3.5 font-sans text-label tabular-nums lining-nums text-on-surface transition-colors duration-150 ease-clearday hover:border-hairline-strong hover:bg-surface-card active:border-primary/25 active:bg-tint active:text-primary motion-reduce:transition-none"
                  >
                    {item}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        {adaBerikutnya ? (
          <Link
            href={buatHref(aktif + 1)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
          >
            <span>Berikutnya</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3.75L10.25 8L6 12.25" />
            </svg>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill bg-surface-tray px-4 text-label text-on-surface-variant"
          >
            <span>Berikutnya</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3.75L10.25 8L6 12.25" />
            </svg>
          </span>
        )}
      </div>
    </nav>
  );
}
