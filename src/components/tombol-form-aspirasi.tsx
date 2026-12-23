import Link from "next/link";

export type VarianTombolAspirasi = "di-latar-biru" | "biasa";
export type UkuranTombolAspirasi = "standar" | "besar";

interface TombolFormAspirasiProps {
  varian?: VarianTombolAspirasi;
  ukuran?: UkuranTombolAspirasi;
  tautan?: string | null;
}

export function TombolFormAspirasi({
  varian = "biasa",
  ukuran = "standar",
  tautan,
}: TombolFormAspirasiProps) {
  const kelasTombol =
    varian === "di-latar-biru"
      ? "bg-inverse-surface text-inverse-on-surface hover:bg-inverse-surface-hover active:bg-primary-pressed focus-visible:outline-on-sky"
      : "bg-primary text-on-primary shadow-button-glow hover:bg-primary-hover active:bg-primary-pressed focus-visible:outline-primary";

  const kelasCakram =
    varian === "di-latar-biru"
      ? "bg-surface-card text-on-surface"
      : "bg-on-primary text-primary";

  const kelasUkuranTombol =
    ukuran === "besar"
      ? "min-h-14 gap-3 py-2.5 pr-2.5 pl-5 text-[16px] leading-[1.2] font-medium sm:gap-4 sm:pl-7"
      : "min-h-12 gap-4 py-2 pr-2 pl-6 text-button";

  const kelasUkuranCakram = ukuran === "besar" ? "h-9 w-9" : "h-8 w-8";

  if (tautan === undefined) {
    return (
      <Link
        href="/mipa-mendengar#formulir-aspirasi"
        className={`group inline-flex w-full items-center justify-center rounded-pill whitespace-nowrap transition-colors duration-150 ease-clearday focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto ${kelasUkuranTombol} ${kelasTombol}`}
      >
        <span>Sampaikan Aspirasi</span>
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-pill ${kelasUkuranCakram} ${kelasCakram}`}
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
            className="transition-transform duration-150 ease-clearday group-hover:translate-x-0.5 motion-reduce:transition-none"
          >
            <path d="M3.5 8h9M8.75 4.25 12.5 8l-3.75 3.75" />
          </svg>
        </span>
      </Link>
    );
  }

  if (!tautan) {
    return (
      <p
        className={
          varian === "di-latar-biru"
            ? "rounded-md border border-hairline-on-sky bg-sky-glass px-space-base py-space-md text-center text-label text-on-sky sm:text-left"
            : "rounded-md border border-hairline bg-surface-tray px-space-base py-space-md text-center text-label text-on-surface-variant sm:text-left"
        }
      >
        Formulir akan segera tersedia.
      </p>
    );
  }

  return (
    <a
      href={tautan}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex w-full items-center justify-center rounded-pill whitespace-nowrap transition-colors duration-150 ease-clearday focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto ${kelasUkuranTombol} ${kelasTombol}`}
    >
      <span>Sampaikan Aspirasi</span>
      <span className="sr-only"> (buka di tab baru)</span>
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-pill ${kelasUkuranCakram} ${kelasCakram}`}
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
          className="transition-transform duration-150 ease-clearday group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        >
          <path d="M4.75 11.25L11.25 4.75M6 4.75H11.25V10" />
        </svg>
      </span>
    </a>
  );
}
