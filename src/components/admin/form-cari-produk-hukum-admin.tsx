import Link from "next/link";
import { PANJANG_MAKS_PENCARIAN } from "@/lib/pencarian";

interface FormCariProdukHukumAdminProps {
  q: string;
  adaPencarian: boolean;
}

export function FormCariProdukHukumAdmin({
  q,
  adaPencarian,
}: FormCariProdukHukumAdminProps) {
  return (
    <div className="rounded-xl bg-surface-tray p-1.5">
      <form
        key={q}
        method="get"
        action="/admin/produk-hukum"
        role="search"
        aria-label="Cari produk hukum"
        className="rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg"
      >
        <div className="grid grid-cols-1 gap-space-base sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="min-w-0">
            <label
              htmlFor="cari-produk-hukum-admin"
              className="mb-space-sm block text-label text-on-surface"
            >
              Cari judul atau nomor
            </label>
            <div className="relative">
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-on-surface-variant"
              >
                <circle cx="9" cy="9" r="5.5" />
                <path d="M13.2 13.2L17 17" />
              </svg>
              <input
                id="cari-produk-hukum-admin"
                name="q"
                type="search"
                maxLength={PANJANG_MAKS_PENCARIAN}
                defaultValue={q}
                placeholder="Contoh: peraturan atau 01/2025"
                className="h-12 w-full rounded-md border border-outline bg-surface-card pr-4 pl-11 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-space-md">
            <button
              type="submit"
              className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none sm:w-auto"
            >
              Cari
            </button>

            {adaPencarian ? (
              <Link
                href="/admin/produk-hukum"
                className="inline-flex min-h-12 items-center justify-center rounded-xs px-space-sm text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none"
              >
                Atur ulang
              </Link>
            ) : null}
          </div>
        </div>
      </form>
    </div>
  );
}
