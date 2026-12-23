import Link from "next/link";
import { VisualPengumuman } from "@/components/pengumuman/visual-pengumuman";
import { validasiUrlGambarPengumuman } from "@/lib/berkas";
import { formatTanggal } from "@/lib/tanggal";
import { buatCuplikan } from "@/lib/teks";
import type { Pengumuman } from "@/lib/tipe";

interface KartuPengumumanProps {
  pengumuman: Pengumuman;
  varian?: "standar" | "sorotan";
  prioritas?: boolean;
}

function IkonPanahKanan() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="transition-transform duration-150 ease-clearday group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
    >
      <path d="M3.5 8h9M8.75 4.25 12.5 8l-3.75 3.75" />
    </svg>
  );
}

export function KartuPengumumanUtama({
  pengumuman,
}: {
  pengumuman: Pengumuman;
}) {
  const tanggal = formatTanggal(pengumuman.tanggal);
  const cuplikan = buatCuplikan(pengumuman.isi, 210);

  return (
    <article className="min-w-0 rounded-[30px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md">
      <Link
        href={`/pengumuman/${pengumuman.slug}`}
        className="group grid grid-cols-1 overflow-hidden rounded-[24px] border border-[#dce8fb] bg-surface-card transition-colors duration-200 ease-clearday hover:border-[#b9d4fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <VisualPengumuman
            gambarUrl={validasiUrlGambarPengumuman(pengumuman.gambar_url)}
            judul={pengumuman.judul}
            varian="utama"
            prioritas
          />
        </div>

        <div className="flex flex-col justify-between p-6 text-left sm:p-8 lg:col-span-5 lg:p-9">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-pill bg-primary px-3 py-1 text-[12px] font-semibold text-on-primary">
                Terbaru
              </span>
              <time
                dateTime={tanggal.dateTime}
                className="text-[13.5px] font-medium text-[#475569]"
              >
                {tanggal.teks}
              </time>
            </div>

            <h3 className="mt-4 break-words font-heading text-[24px] leading-[1.22] font-semibold tracking-[-0.025em] text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary motion-reduce:transition-none sm:text-[28px] lg:text-[30px]">
              {pengumuman.judul}
            </h3>

            <span
              aria-hidden="true"
              className="mt-4 block h-[3px] w-12 rounded-full bg-primary"
            />

            {cuplikan ? (
              <p className="mt-4 line-clamp-4 break-words text-body leading-[1.68] text-[#475569]">
                {cuplikan}
              </p>
            ) : null}
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-hairline pt-5 text-button font-semibold text-primary">
            <span>Baca selengkapnya</span>
            <IkonPanahKanan />
          </div>
        </div>
      </Link>
    </article>
  );
}

export function KartuPengumuman({
  pengumuman,
  varian = "standar",
  prioritas = false,
}: KartuPengumumanProps) {
  const adalahSorotan = varian === "sorotan";
  const tanggal = formatTanggal(pengumuman.tanggal);
  const cuplikan = buatCuplikan(
    pengumuman.isi,
    adalahSorotan ? 185 : 145,
  );

  return (
    <article className="h-full min-w-0">
      <Link
        href={`/pengumuman/${pengumuman.slug}`}
        className="group block h-full rounded-[26px] bg-surface-tray p-1.5 transition-all duration-200 ease-clearday hover:-translate-y-0.5 hover:bg-[#e1ecfe] hover:shadow-[0_18px_36px_-20px_rgba(18,52,120,0.18)] active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-hairline bg-surface-card">
          <VisualPengumuman
            gambarUrl={validasiUrlGambarPengumuman(pengumuman.gambar_url)}
            judul={pengumuman.judul}
            varian="kartu"
            prioritas={prioritas}
          />

          <div className="flex flex-1 flex-col p-5 text-left sm:p-6">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[#475569]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
              />
              <time dateTime={tanggal.dateTime}>{tanggal.teks}</time>
            </div>

            <h3
              className={`mt-2.5 line-clamp-2 break-words font-heading font-semibold tracking-[-0.015em] text-on-surface transition-colors duration-150 ease-clearday group-hover:text-primary motion-reduce:transition-none ${
                adalahSorotan
                  ? "text-[20px] leading-[1.26] sm:text-[22px]"
                  : "text-[18.5px] leading-[1.3] sm:text-[19.5px]"
              }`}
            >
              {pengumuman.judul}
            </h3>

            {cuplikan ? (
              <p className="mt-2.5 line-clamp-3 break-words text-[15px] leading-[1.6] text-[#475569]">
                {cuplikan}
              </p>
            ) : null}

            <div className="mt-auto pt-5">
              <div className="flex items-center justify-between border-t border-hairline pt-4 text-[13.5px] font-semibold text-primary">
                <span>Baca pengumuman</span>
                <IkonPanahKanan />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
