import { ambilTautanFormAspirasi } from "@/lib/situs";

export type VarianTombolAspirasi = "di-latar-biru" | "biasa";

interface TombolFormAspirasiProps {
  varian?: VarianTombolAspirasi;
  tautan?: string | null;
}

export function TombolFormAspirasi({
  varian = "biasa",
  tautan,
}: TombolFormAspirasiProps) {
  const tautanAktif =
    tautan !== undefined ? tautan : ambilTautanFormAspirasi();

  if (!tautanAktif) {
    return (
      <>
        {/* TODO: Isi tautan Google Form melalui NEXT_PUBLIC_GOOGLE_FORM_URL. */}
        <p
          className={
            varian === "di-latar-biru"
              ? "rounded-md border border-hairline-on-sky bg-sky-glass px-space-base py-space-md text-center text-label text-on-sky sm:text-left"
              : "rounded-md border border-hairline bg-surface-tray px-space-base py-space-md text-center text-label text-on-surface-variant sm:text-left"
          }
        >
          Formulir akan segera tersedia.
        </p>
      </>
    );
  }

  const kelasTombol =
    varian === "di-latar-biru"
      ? "bg-inverse-surface text-inverse-on-surface hover:bg-inverse-surface-hover active:bg-primary-pressed focus-visible:outline-on-sky"
      : "bg-primary text-on-primary shadow-button-glow hover:bg-primary-hover active:bg-primary-pressed focus-visible:outline-primary";

  const kelasCakram =
    varian === "di-latar-biru"
      ? "bg-surface-card text-on-surface"
      : "bg-on-primary text-primary";

  return (
    <a
      href={tautanAktif}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex min-h-12 w-full items-center justify-center gap-4 rounded-pill py-2 pr-2 pl-6 text-button whitespace-nowrap transition-colors duration-150 ease-clearday focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto ${kelasTombol}`}
    >
      <span>Sampaikan Aspirasi</span>
      <span className="sr-only"> (buka di tab baru)</span>
      <span
        aria-hidden="true"
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill ${kelasCakram}`}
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
          className="transition-transform duration-150 ease-clearday group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          <path d="M4.75 11.25L11.25 4.75M6 4.75H11.25V10" />
        </svg>
      </span>
    </a>
  );
}
