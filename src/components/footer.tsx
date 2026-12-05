import Link from "next/link";
import { DATA_SITUS, type MediaSosialId } from "@/lib/situs";

const TAUTAN_CEPAT = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Anggota Parlemen", href: "/anggota-parlemen" },
  { label: "Produk Hukum", href: "/produk-hukum" },
  { label: "Pengumuman", href: "/pengumuman" },
  { label: "MIPA Mendengar", href: "/mipa-mendengar" },
] as const;

function IkonMediaSosial({ id }: { id: MediaSosialId }) {
  if (id === "instagram") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.25" cy="6.75" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (id === "youtube") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2.75" y="5.5" width="18.5" height="13" rx="3.5" />
        <path d="M10.25 9.25L15 12l-4.75 2.75V9.25Z" />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.25 4.25L10.9 13l-6.4 6.75h1.95l5.35-5.7 4.45 5.7h3.5l-7-9.15 6.05-6.35h-1.95l-4.95 5.3-4.15-5.3H4.25Z" />
    </svg>
  );
}

export function Footer() {
  const petaUrl = DATA_SITUS.petaEmbedUrl.trim();

  return (
    <footer className="mt-space-xxl bg-surface text-on-surface-variant md:mt-space-xxxl">
      <div className="mx-auto w-full max-w-container px-space-lg pt-space-xxl md:px-space-xl md:pt-[72px] lg:pt-[80px]">
        <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 lg:grid-cols-12 lg:gap-space-lg">
          <div className="flex flex-col gap-space-lg lg:col-span-4">
            <Link
              href="/"
              className="inline-flex min-h-11 w-fit items-center gap-2.5 rounded-pill pr-2"
            >
              {/* TODO: Ganti tanda cincin sementara dengan logo resmi DPM FMIPA. */}
              <span
                aria-hidden="true"
                className="clearday-ring block h-6 w-6 shrink-0 rounded-pill"
              />
              <span className="font-heading text-[21px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-on-surface">
                {DATA_SITUS.nama}
              </span>
            </Link>

            <div className="flex flex-col gap-space-sm">
              <h2 className="font-sans text-label text-on-surface">Sekretariat</h2>
              <address className="max-w-[34ch] text-body not-italic text-on-surface-variant">
                {DATA_SITUS.alamat}
              </address>
            </div>

            <div className="flex flex-col gap-space-sm">
              <h2 className="font-sans text-label text-on-surface">Media Sosial</h2>
              <ul className="flex flex-wrap items-center gap-space-sm">
                {DATA_SITUS.mediaSosial.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.tautan}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-hairline bg-surface-tray text-on-surface-variant transition-colors duration-150 ease-clearday hover:border-hairline-strong hover:bg-tint hover:text-primary active:bg-primary active:text-on-primary"
                    >
                      <IkonMediaSosial id={item.id} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <nav
            aria-label="Tautan cepat footer"
            className="flex flex-col gap-space-sm lg:col-span-3"
          >
            <h2 className="font-sans text-label text-on-surface">Tautan Cepat</h2>
            <ul className="flex flex-col">
              {TAUTAN_CEPAT.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center rounded-xs text-body text-on-surface-variant transition-colors duration-150 ease-clearday hover:text-on-surface active:text-primary-pressed"
                  >
                    <span className="clearday-footer-link-label">
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-space-sm md:col-span-2 lg:col-span-5">
            <h2 className="font-sans text-label text-on-surface">Lokasi Sekretariat</h2>
            <div className="h-[196px] w-full overflow-hidden rounded-lg border border-hairline bg-surface-tray">
              {petaUrl ? (
                <iframe
                  src={petaUrl}
                  title="Peta lokasi Sekretariat DPM FMIPA"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  width={480}
                  height={196}
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-space-sm px-space-lg text-center">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-tint text-primary"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 20.5s6-5.2 6-10.25a6 6 0 1 0-12 0C6 15.3 12 20.5 12 20.5Z" />
                      <circle cx="12" cy="10.25" r="2.25" />
                    </svg>
                  </span>
                  <p className="max-w-[34ch] text-caption text-on-surface-variant">
                    Peta akan ditampilkan setelah titik lokasi sekretariat
                    ditentukan.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-space-xxl flex flex-col items-center justify-between gap-space-sm border-t border-hairline pt-space-lg text-caption text-on-surface-variant sm:flex-row">
          <p>© 2026 {DATA_SITUS.nama}</p>
          <a
            href="#konten"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xs text-caption font-medium text-on-surface-variant transition-colors duration-150 ease-clearday hover:text-on-surface active:text-primary-pressed"
          >
            <span className="clearday-footer-link-label">Kembali ke atas</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 12.5V3.5M4.5 7L8 3.5L11.5 7" />
            </svg>
          </a>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none mt-space-xxl overflow-hidden select-none px-space-base text-center md:mt-space-xxxl"
      >
        <p className="clearday-wordmark -mb-[0.18em] font-heading text-[clamp(2.75rem,15.5vw,13.5rem)] leading-[0.88] font-medium tracking-[-0.05em] whitespace-nowrap">
          {DATA_SITUS.nama}
        </p>
      </div>
    </footer>
  );
}
