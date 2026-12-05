import Link from "next/link";
import {
  BATAS_PRODUK_HUKUM,
  PANJANG_MAKS_PENCARIAN,
} from "@/lib/data/produk-hukum";
import { DAFTAR_JENIS_PRODUK_HUKUM } from "@/lib/label";
import type { JenisProdukHukum } from "@/lib/tipe";

interface FormFilterProdukHukumProps {
  q: string;
  jenis?: JenisProdukHukum;
  tahun?: number;
  daftarTahun: readonly number[];
  adaFilterAktif: boolean;
  total: number;
}

function IkonPanahSelect() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-on-surface-variant"
    >
      <path d="M5.5 7.75L10 12.25L14.5 7.75" />
    </svg>
  );
}

export function FormFilterProdukHukum({
  q,
  jenis,
  tahun,
  daftarTahun,
  adaFilterAktif,
  total,
}: FormFilterProdukHukumProps) {
  const teksJumlah =
    total > BATAS_PRODUK_HUKUM
      ? `Menampilkan ${BATAS_PRODUK_HUKUM} dari ${total} dokumen. Persempit pencarian untuk melihat yang lain.`
      : `Menampilkan ${total} dokumen.`;

  const kunciForm = `${q}|${jenis ?? ""}|${tahun ?? ""}`;

  return (
    <div className="mb-space-xl">
      <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <form
          key={kunciForm}
          method="get"
          action="/produk-hukum"
          role="search"
          aria-label="Cari dan saring produk hukum"
          className="rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg"
        >
          <div className="grid grid-cols-1 gap-space-base sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_200px_172px_auto] lg:items-end">
            <div className="min-w-0 sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="cari-produk-hukum"
                className="mb-space-sm block text-label text-on-surface"
              >
                Cari judul atau nomor
              </label>
              <input
                id="cari-produk-hukum"
                name="q"
                type="search"
                maxLength={PANJANG_MAKS_PENCARIAN}
                defaultValue={q}
                placeholder="Contoh: peraturan atau 01/2025"
                className="h-12 w-full rounded-md border border-outline bg-surface-card px-4 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none"
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="filter-jenis"
                className="mb-space-sm block text-label text-on-surface"
              >
                Jenis
              </label>
              <div className="relative">
                <select
                  id="filter-jenis"
                  name="jenis"
                  defaultValue={jenis ?? ""}
                  className="clearday-select h-12 w-full rounded-md border border-outline bg-surface-card py-0 pr-10 pl-4 text-body leading-normal text-on-surface transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none"
                >
                  <option value="">Semua jenis</option>
                  {DAFTAR_JENIS_PRODUK_HUKUM.map((opsi) => (
                    <option key={opsi.nilai} value={opsi.nilai}>
                      {opsi.label}
                    </option>
                  ))}
                </select>
                <IkonPanahSelect />
              </div>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="filter-tahun"
                className="mb-space-sm block text-label text-on-surface"
              >
                Tahun
              </label>
              <div className="relative">
                <select
                  id="filter-tahun"
                  name="tahun"
                  defaultValue={tahun !== undefined ? String(tahun) : ""}
                  className="clearday-select h-12 w-full rounded-md border border-outline bg-surface-card py-0 pr-10 pl-4 font-sans text-body leading-normal tabular-nums lining-nums text-on-surface transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none"
                >
                  <option value="">Semua tahun</option>
                  {daftarTahun.map((itemTahun) => (
                    <option key={itemTahun} value={String(itemTahun)}>
                      {itemTahun}
                    </option>
                  ))}
                </select>
                <IkonPanahSelect />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-space-md sm:col-span-2 lg:col-span-1">
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none sm:w-auto"
              >
                Terapkan
              </button>

              {adaFilterAktif ? (
                <Link
                  href="/produk-hukum"
                  className="inline-flex min-h-12 items-center justify-center rounded-xs px-space-sm text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none"
                >
                  Atur ulang
                </Link>
              ) : null}
            </div>
          </div>
        </form>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-space-base font-sans text-label tabular-nums lining-nums text-on-surface-variant"
      >
        {teksJumlah}
      </p>
    </div>
  );
}
