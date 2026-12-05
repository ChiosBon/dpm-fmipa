import Link from "next/link";
import { GambarPengumuman } from "@/components/gambar-pengumuman";
import { formatTanggal } from "@/lib/tanggal";
import { buatCuplikan } from "@/lib/teks";
import type { Pengumuman } from "@/lib/tipe";

interface KartuPengumumanProps {
  pengumuman: Pengumuman;
}

const PANJANG_CUPLIKAN = 160;

export function KartuPengumuman({ pengumuman }: KartuPengumumanProps) {
  const tanggal = formatTanggal(pengumuman.tanggal);
  const cuplikan = buatCuplikan(pengumuman.isi, PANJANG_CUPLIKAN);

  return (
    <article className="h-full min-w-0">
      {/* TODO: Halaman detail /pengumuman/[slug] dibuat pada tahap halaman Pengumuman. */}
      <Link
        href={`/pengumuman/${pengumuman.slug}`}
        className="group block h-full rounded-xl bg-surface-tray p-2 transition-colors duration-150 ease-clearday active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <div className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-space-base transition-colors duration-150 ease-clearday group-hover:border-hairline-strong sm:p-space-lg">
          <GambarPengumuman
            gambarUrl={pengumuman.gambar_url}
            judul={pengumuman.judul}
            ukuran="kartu"
          />

          <div className="mt-space-base flex flex-1 flex-col gap-space-sm text-left">
            <time
              dateTime={tanggal.dateTime}
              className="text-caption font-medium text-on-surface-variant"
            >
              {tanggal.teks}
            </time>

            <h3 className="line-clamp-2 break-words font-heading text-title-sm text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary">
              {pengumuman.judul}
            </h3>

            {cuplikan && (
              <p className="line-clamp-3 break-words text-body text-on-surface-variant">
                {cuplikan}
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
