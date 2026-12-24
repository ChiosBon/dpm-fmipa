import Link from "next/link";
import { hapusPengumuman } from "@/app/admin/(panel)/pengumuman/actions";
import { TombolHapusPengumuman } from "@/components/admin/tombol-hapus-pengumuman";
import type { PengumumanAdminItem } from "@/lib/data/admin-pengumuman";
import { formatTanggal } from "@/lib/tanggal";

interface DaftarPengumumanAdminProps {
  item: readonly PengumumanAdminItem[];
}

export function DaftarPengumumanAdmin({ item }: DaftarPengumumanAdminProps) {
  return (
    <ul role="list" className="list-none space-y-space-md">
      {item.map((pengumuman) => {
        const tanggal = formatTanggal(pengumuman.tanggal);
        const adaGambar = Boolean(pengumuman.gambar_url?.trim());
        const aksiHapus = hapusPengumuman.bind(null, pengumuman.id);

        return (
          <li
            key={pengumuman.id}
            className="group min-w-0 rounded-xl bg-surface-tray p-1.5 transition-colors duration-150 ease-clearday hover:bg-[#e6eefb] motion-reduce:transition-none"
          >
            <article className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base transition-colors duration-150 ease-clearday group-hover:border-hairline-strong sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-xl motion-reduce:transition-none">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1.5">
                  <time
                    dateTime={tanggal.dateTime}
                    className="font-sans text-label tabular-nums lining-nums text-on-surface-variant"
                  >
                    {tanggal.teks}
                  </time>

                  {adaGambar ? (
                    <span className="inline-flex h-6 items-center rounded-pill bg-success-container px-2.5 text-caption font-medium text-success">
                      Ada gambar
                    </span>
                  ) : (
                    <span className="inline-flex h-6 items-center rounded-pill bg-surface-tray px-2.5 text-caption font-medium text-on-surface-variant">
                      Tanpa gambar
                    </span>
                  )}
                </div>

                <h3 className="mt-space-sm break-words [overflow-wrap:anywhere] font-heading text-title-sm text-on-surface">
                  {pengumuman.judul}
                </h3>

                <p className="mt-space-xs min-w-0 text-caption text-on-surface-variant">
                  <span className="sr-only">Slug: </span>
                  <code className="inline-block max-w-full break-words [overflow-wrap:anywhere] rounded-xs bg-surface-tray px-2 py-0.5 font-mono text-caption text-on-surface">
                    /{pengumuman.slug}
                  </code>
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
                <Link
                  href={`/admin/pengumuman/${encodeURIComponent(pengumuman.id)}/ubah`}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
                >
                  <span>Ubah</span>
                  <span className="sr-only">: {pengumuman.judul}</span>
                </Link>

                <TombolHapusPengumuman
                  id={pengumuman.id}
                  judul={pengumuman.judul}
                  aksi={aksiHapus}
                />

                <a
                  href={`/pengumuman/${encodeURIComponent(pengumuman.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xs px-space-xs text-button text-primary transition-colors duration-150 ease-clearday hover:text-primary-hover hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none"
                >
                  <span>Lihat di situs</span>
                  <span className="sr-only">
                    : {pengumuman.judul} (buka di tab baru)
                  </span>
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
                </a>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
