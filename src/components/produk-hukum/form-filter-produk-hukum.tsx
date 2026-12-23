import Link from "next/link";
import {
  BATAS_PRODUK_HUKUM,
  PANJANG_MAKS_PENCARIAN,
} from "@/lib/data/produk-hukum";
import { DAFTAR_JENIS_PRODUK_HUKUM, labelJenis } from "@/lib/label";
import type { JenisProdukHukum } from "@/lib/tipe";

interface FormFilterProdukHukumProps {
  q: string;
  jenis?: JenisProdukHukum;
  tahun?: number;
  daftarTahun: readonly number[];
  adaFilterAktif: boolean;
  total: number;
}

function buatUrlProdukHukum(params: {
  q?: string;
  jenis?: JenisProdukHukum;
  tahun?: number;
}): string {
  const query = new URLSearchParams();
  const qBersih = params.q?.trim();
  if (qBersih) {
    query.set("q", qBersih);
  }
  if (params.jenis) {
    query.set("jenis", params.jenis);
  }
  if (params.tahun !== undefined) {
    query.set("tahun", String(params.tahun));
  }
  const teksQuery = query.toString();
  return teksQuery ? `/produk-hukum?${teksQuery}` : "/produk-hukum";
}

function IkonCari() {
  return (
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
      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#475569]"
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="M13.2 13.2L17 17" />
    </svg>
  );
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
      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[#475569]"
    >
      <path d="M5.5 7.75L10 12.25L14.5 7.75" />
    </svg>
  );
}

function IkonSilang() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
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
    <div className="relative z-20 -mt-10 mb-space-xl md:-mt-12 md:mb-space-xxl">
      <div className="rounded-[28px] bg-white/45 p-1.5 shadow-float ring-1 ring-white/60 backdrop-blur-md">
        <div className="rounded-[22px] border border-[#dce8fb] bg-surface-card p-4 sm:p-5 lg:p-6">
          <form
            key={kunciForm}
            method="get"
            action="/produk-hukum"
            role="search"
            aria-label="Cari dan saring produk hukum"
          >
            {jenis ? (
              <input type="hidden" name="jenis" value={jenis} />
            ) : null}

            <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_188px_auto] lg:items-end">
              <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                <label
                  htmlFor="cari-produk-hukum"
                  className="mb-space-sm block text-label text-on-surface"
                >
                  Cari judul atau nomor
                </label>
                <div className="relative">
                  <IkonCari />
                  <input
                    id="cari-produk-hukum"
                    name="q"
                    type="search"
                    maxLength={PANJANG_MAKS_PENCARIAN}
                    defaultValue={q}
                    placeholder="Contoh: peraturan atau 01/2025"
                    className="h-12 w-full rounded-[14px] border border-[#b9cae3] bg-surface-card pr-4 pl-11 text-body text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none"
                  />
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
                    className="clearday-select h-12 w-full rounded-[14px] border border-[#b9cae3] bg-surface-card py-0 pr-10 pl-4 font-sans text-body leading-normal tabular-nums lining-nums text-on-surface transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none"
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

              <div className="sm:col-span-2 lg:col-span-1">
                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none lg:w-auto"
                >
                  Terapkan
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4 border-t border-hairline pt-4">
            <nav
              aria-label="Filter cepat jenis produk hukum"
              className="flex flex-wrap items-center gap-2"
            >
              <Link
                href={buatUrlProdukHukum({ q, tahun })}
                aria-current={!jenis ? "page" : undefined}
                className={`inline-flex min-h-11 items-center justify-center rounded-pill px-4 text-label whitespace-nowrap transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                  !jenis
                    ? "bg-primary font-semibold text-on-primary shadow-[0_8px_18px_-6px_rgba(18,87,227,0.38)]"
                    : "bg-surface text-on-surface hover:bg-surface-tray active:bg-tint active:text-primary"
                }`}
              >
                Semua jenis
              </Link>

              {DAFTAR_JENIS_PRODUK_HUKUM.map((opsi) => {
                const terpilih = jenis === opsi.nilai;
                return (
                  <Link
                    key={opsi.nilai}
                    href={buatUrlProdukHukum({
                      q,
                      jenis: opsi.nilai,
                      tahun,
                    })}
                    aria-current={terpilih ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center justify-center rounded-pill px-4 text-label whitespace-nowrap transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                      terpilih
                        ? "bg-primary font-semibold text-on-primary shadow-[0_8px_18px_-6px_rgba(18,87,227,0.38)]"
                        : "bg-surface text-on-surface hover:bg-surface-tray active:bg-tint active:text-primary"
                    }`}
                  >
                    {opsi.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      <div className="mt-space-base flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 font-sans text-label tabular-nums lining-nums text-[#475569]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-primary"
          />
          <span>{teksJumlah}</span>
        </p>

        {adaFilterAktif ? (
          <div className="flex flex-wrap items-center gap-2">
            {q ? (
              <Link
                href={buatUrlProdukHukum({ jenis, tahun })}
                aria-label={`Hapus filter kata kunci ${q}`}
                className="inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-pill border border-[#cfe2fc] bg-[#eef5ff] px-3.5 text-[13px] font-medium text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-tint motion-reduce:transition-none"
              >
                <span className="truncate">Kata kunci: &ldquo;{q}&rdquo;</span>
                <IkonSilang />
              </Link>
            ) : null}

            {jenis ? (
              <Link
                href={buatUrlProdukHukum({ q, tahun })}
                aria-label={`Hapus filter jenis ${labelJenis(jenis)}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-[#cfe2fc] bg-[#eef5ff] px-3.5 text-[13px] font-medium text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-tint motion-reduce:transition-none"
              >
                <span>Jenis: {labelJenis(jenis)}</span>
                <IkonSilang />
              </Link>
            ) : null}

            {tahun !== undefined ? (
              <Link
                href={buatUrlProdukHukum({ q, jenis })}
                aria-label={`Hapus filter tahun ${tahun}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-[#cfe2fc] bg-[#eef5ff] px-3.5 text-[13px] font-medium tabular-nums lining-nums text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-tint motion-reduce:transition-none"
              >
                <span>Tahun: {tahun}</span>
                <IkonSilang />
              </Link>
            ) : null}

            <Link
              href="/produk-hukum"
              className="inline-flex min-h-11 items-center justify-center rounded-xs px-3 text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none"
            >
              Atur ulang
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
