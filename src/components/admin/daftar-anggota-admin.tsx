"use client";

import Link from "next/link";
import type { StatusHapusAnggota } from "@/app/admin/(panel)/anggota/actions";
import { TombolHapusAnggota } from "@/components/admin/tombol-hapus-anggota";
import { FotoAnggota } from "@/components/foto-anggota";
import { namaKomisi, URUTAN_NOMOR_KOMISI } from "@/content/komisi";
import { labelJabatan } from "@/lib/label";
import type { Anggota, JabatanPimpinan, NomorKomisi } from "@/lib/tipe";
import { urutkanKelompok } from "@/lib/urutan";

export type AksiHapusAnggota = (
  state: StatusHapusAnggota,
  formData: FormData,
) => Promise<StatusHapusAnggota>;

export interface ItemAnggotaAdmin {
  anggota: Anggota;
  aksiHapus: AksiHapusAnggota;
}

export interface DaftarAnggotaAdminProps {
  item: ItemAnggotaAdmin[];
  modePencarian: boolean;
}

const URUTAN_PIMPINAN: readonly JabatanPimpinan[] = [
  "ketua",
  "sekretaris",
  "bendahara",
];

function BarisAnggota({ entri }: { entri: ItemAnggotaAdmin }) {
  const { anggota, aksiHapus } = entri;
  const teksJabatan = labelJabatan(anggota.jabatan, anggota.komisi);

  return (
    <li className="group rounded-xl bg-surface-tray p-1.5 transition-colors duration-150 ease-clearday hover:bg-[#e6eefb] motion-reduce:transition-none">
      <article className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base transition-colors duration-150 ease-clearday group-hover:border-hairline-strong sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-lg motion-reduce:transition-none">
        <div className="flex min-w-0 flex-1 items-start gap-space-md">
          <div className="w-12 shrink-0 sm:w-14">
            <FotoAnggota
              fotoUrl={anggota.foto_url}
              nama={anggota.nama}
              jabatan={teksJabatan}
              ukuran="kecil"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="break-words [overflow-wrap:anywhere] font-heading text-title-sm text-on-surface">
              {anggota.nama}
            </p>
            <div className="mt-space-xs flex flex-wrap items-center gap-x-space-sm gap-y-space-xs">
              <span className="text-label text-on-surface-variant">
                {teksJabatan}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          <Link
            href={`/admin/anggota/${anggota.id}/ubah`}
            aria-label={`Ubah anggota: ${anggota.nama}`}
            className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none"
          >
            Ubah
          </Link>

          <TombolHapusAnggota
            id={anggota.id}
            nama={anggota.nama}
            aksi={aksiHapus}
          />
        </div>
      </article>
    </li>
  );
}

function urutkanEntriUrutan(daftar: ItemAnggotaAdmin[]): ItemAnggotaAdmin[] {
  const peta = new Map<string, ItemAnggotaAdmin>();
  for (const entri of daftar) {
    peta.set(entri.anggota.id, entri);
  }

  return urutkanKelompok(daftar.map((entri) => entri.anggota))
    .map((anggota) => peta.get(anggota.id))
    .filter((entri): entri is ItemAnggotaAdmin => Boolean(entri));
}

function kelompokkanAnggota(item: ItemAnggotaAdmin[]): {
  pimpinan: ItemAnggotaAdmin[];
  komisi: Array<{
    nomor: NomorKomisi;
    ketua: ItemAnggotaAdmin[];
    anggota: ItemAnggotaAdmin[];
  }>;
} {
  const pimpinan: ItemAnggotaAdmin[] = [];
  for (const jabatan of URUTAN_PIMPINAN) {
    const cocok = urutkanEntriUrutan(
      item.filter((entri) => entri.anggota.jabatan === jabatan),
    );
    pimpinan.push(...cocok);
  }

  const komisi = URUTAN_NOMOR_KOMISI.map((nomor) => {
    const ketua = urutkanEntriUrutan(
      item.filter(
        (entri) =>
          entri.anggota.jabatan === "ketua_komisi" &&
          entri.anggota.komisi === nomor,
      ),
    );
    const anggota = urutkanEntriUrutan(
      item.filter(
        (entri) =>
          entri.anggota.jabatan === "anggota_komisi" &&
          entri.anggota.komisi === nomor,
      ),
    );

    return { nomor, ketua, anggota };
  });

  return { pimpinan, komisi };
}

export function DaftarAnggotaAdmin({
  item,
  modePencarian,
}: DaftarAnggotaAdminProps) {
  const struktur = kelompokkanAnggota(item);
  const daftarPencarianDatar = [
    ...struktur.pimpinan,
    ...struktur.komisi.flatMap((kelompok) => [
      ...kelompok.ketua,
      ...kelompok.anggota,
    ]),
  ];

  return (
    <div>
      {modePencarian ? (
        <section aria-labelledby="judul-hasil-cari-anggota">
          <h2 id="judul-hasil-cari-anggota" className="sr-only">
            Hasil pencarian anggota
          </h2>

          <ul role="list" className="list-none space-y-space-md">
            {daftarPencarianDatar.map((entri) => (
              <BarisAnggota key={entri.anggota.id} entri={entri} />
            ))}
          </ul>
        </section>
      ) : (
        <div className="space-y-space-xl">
          <section
            aria-labelledby="kelompok-pimpinan-admin"
            className="rounded-xl bg-surface-tray/60 p-3 sm:p-4"
          >
            <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm px-1">
              <h2
                id="kelompok-pimpinan-admin"
                className="font-heading text-title text-on-surface"
              >
                Pimpinan
              </h2>
              <span className="inline-flex h-7 items-center rounded-pill bg-surface-card px-3 font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant ring-1 ring-hairline">
                {struktur.pimpinan.length} anggota
              </span>
            </div>

            {struktur.pimpinan.length === 0 ? (
              <div className="rounded-lg border border-hairline bg-surface-card px-space-base py-space-lg text-body text-on-surface-variant">
                Belum ada anggota pimpinan.
              </div>
            ) : (
              <ul role="list" className="list-none space-y-space-md">
                {struktur.pimpinan.map((entri) => (
                  <BarisAnggota key={entri.anggota.id} entri={entri} />
                ))}
              </ul>
            )}
          </section>

          {struktur.komisi.map((kelompok) => {
            const labelKelompok = namaKomisi(kelompok.nomor);
            const totalKelompok =
              kelompok.ketua.length + kelompok.anggota.length;
            const idHeading = `kelompok-komisi-${kelompok.nomor}-admin`;

            return (
              <section
                key={kelompok.nomor}
                aria-labelledby={idHeading}
                className="rounded-xl bg-surface-tray/60 p-3 sm:p-4"
              >
                <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm px-1">
                  <h2
                    id={idHeading}
                    className="font-heading text-title text-on-surface"
                  >
                    {labelKelompok}
                  </h2>
                  <div className="flex flex-wrap items-center gap-space-sm">
                    <span className="inline-flex h-7 items-center rounded-pill bg-surface-card px-3 font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant ring-1 ring-hairline">
                      {totalKelompok} anggota
                    </span>
                    <Link
                      href={`/admin/anggota/komisi/${kelompok.nomor}`}
                      aria-label={`Ubah seluruh anggota ${labelKelompok}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label font-medium text-on-surface transition-colors duration-150 ease-clearday hover:bg-tint hover:text-primary active:border-primary motion-reduce:transition-none"
                    >
                      Ubah komisi
                    </Link>
                  </div>
                </div>

                {totalKelompok === 0 ? (
                  <div className="rounded-lg border border-hairline bg-surface-card px-space-base py-space-lg text-body text-on-surface-variant">
                    Belum ada anggota di {labelKelompok}.
                  </div>
                ) : (
                  <ul role="list" className="list-none space-y-space-md">
                    {kelompok.ketua.map((entri) => (
                      <BarisAnggota key={entri.anggota.id} entri={entri} />
                    ))}

                    {kelompok.anggota.map((entri) => (
                      <BarisAnggota key={entri.anggota.id} entri={entri} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
