import Link from "next/link";
import type { StatusHapusProdukHukum } from "@/app/admin/(panel)/produk-hukum/actions";
import { TombolHapusProdukHukum } from "@/components/admin/tombol-hapus-produk-hukum";
import { labelJenis } from "@/lib/label";
import type { ProdukHukum } from "@/lib/tipe";

export type AksiHapusProdukHukum = (
  state: StatusHapusProdukHukum,
  formData: FormData,
) => Promise<StatusHapusProdukHukum>;

export interface ItemProdukHukumAdmin {
  dokumen: ProdukHukum;
  urlPdfValid: string | null;
  aksiHapus: AksiHapusProdukHukum;
}

export interface DaftarProdukHukumAdminProps {
  item: readonly ItemProdukHukumAdmin[];
}

function IkonTabBaru() {
  return (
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
      className="shrink-0"
    >
      <path d="M6 3.5H12.5V10M12.25 3.75L4 12" />
    </svg>
  );
}

export function DaftarProdukHukumAdmin({ item }: DaftarProdukHukumAdminProps) {
  return (
    <ul role="list" className="list-none space-y-space-md">
      {item.map(({ dokumen, urlPdfValid, aksiHapus }) => {
        const teksJenis = labelJenis(dokumen.jenis);

        return (
          <li
            key={dokumen.id}
            className="group min-w-0 rounded-xl bg-surface-tray p-1.5 transition-colors duration-150 ease-clearday hover:bg-[#e6eefb] motion-reduce:transition-none"
          >
            <article className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base transition-colors duration-150 ease-clearday group-hover:border-hairline-strong sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-xl motion-reduce:transition-none">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1.5">
                  <span className="inline-flex h-7 items-center rounded-pill bg-tint px-3 text-caption font-medium text-primary">
                    {teksJenis}
                  </span>
                  <span className="font-sans text-label tabular-nums lining-nums text-on-surface-variant">
                    {dokumen.tahun}
                  </span>
                </div>

                <h3 className="mt-space-sm break-words [overflow-wrap:anywhere] font-heading text-title-sm text-on-surface">
                  {dokumen.judul}
                </h3>

                <p className="mt-space-xs break-words [overflow-wrap:anywhere] font-sans text-label tabular-nums lining-nums text-on-surface-variant">
                  Nomor: {dokumen.nomor}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
                {urlPdfValid ? (
                  <a
                    href={urlPdfValid}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Lihat PDF: ${dokumen.judul} (buka di tab baru)`}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-primary transition-colors duration-150 ease-clearday hover:bg-tint/50 hover:text-primary-hover active:border-primary motion-reduce:transition-none"
                  >
                    <span>Lihat PDF</span>
                    <IkonTabBaru />
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 items-center rounded-pill bg-surface-tray px-4 text-caption font-medium text-on-surface-variant">
                    Berkas tidak tersedia
                  </span>
                )}

                <Link
                  href={`/admin/produk-hukum/${encodeURIComponent(dokumen.id)}/ubah`}
                  aria-label={`Ubah produk hukum: ${dokumen.judul}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                >
                  Ubah
                </Link>

                <TombolHapusProdukHukum
                  id={dokumen.id}
                  judul={dokumen.judul}
                  aksi={aksiHapus}
                />
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
