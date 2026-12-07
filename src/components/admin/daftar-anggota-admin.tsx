"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import type {
  StatusGeserAnggota,
  StatusHapusAnggota,
} from "@/app/admin/(panel)/anggota/actions";
import { TombolHapusAnggota } from "@/components/admin/tombol-hapus-anggota";
import { FotoAnggota } from "@/components/foto-anggota";
import { namaKomisi, URUTAN_NOMOR_KOMISI } from "@/content/komisi";
import { labelJabatan } from "@/lib/label";
import type { Anggota, JabatanPimpinan, NomorKomisi } from "@/lib/tipe";
import { urutkanKelompok, type ArahGeser } from "@/lib/urutan";

export type AksiHapusAnggota = (
  state: StatusHapusAnggota,
  formData: FormData,
) => Promise<StatusHapusAnggota>;

export type AksiGeserAnggota = (
  state: StatusGeserAnggota,
  formData: FormData,
) => Promise<StatusGeserAnggota>;

export interface ItemAnggotaAdmin {
  anggota: Anggota;
  aksiHapus: AksiHapusAnggota;
  aksiNaik?: AksiGeserAnggota;
  aksiTurun?: AksiGeserAnggota;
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

const STATUS_GESER_AWAL: StatusGeserAnggota = {};

function IkonPanahNaik() {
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
      <path d="M8 12.5V3.5M4.25 7.25L8 3.5L11.75 7.25" />
    </svg>
  );
}

function IkonPanahTurun() {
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
      <path d="M8 3.5V12.5M4.25 8.75L8 12.5L11.75 8.75" />
    </svg>
  );
}

function IkonGalatKecil() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 shrink-0"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

interface TombolGeserFormProps {
  idAnggota: string;
  nama: string;
  arah: ArahGeser;
  aksi: AksiGeserAnggota;
  sedangMenggeser: boolean;
  adalahTombolAktif: boolean;
  onJalankan: (
    aksi: AksiGeserAnggota,
    idAnggota: string,
    arah: ArahGeser,
  ) => void;
}

function TombolGeserForm({
  idAnggota,
  nama,
  arah,
  aksi,
  sedangMenggeser,
  adalahTombolAktif,
  onJalankan,
}: TombolGeserFormProps) {
  const [, aksiForm] = useActionState(aksi, STATUS_GESER_AWAL);
  const labelAkses =
    arah === "naik"
      ? `Naikkan ${nama} satu posisi`
      : `Turunkan ${nama} satu posisi`;
  const teksTampil = adalahTombolAktif
    ? "Memindah..."
    : arah === "naik"
      ? "Naik"
      : "Turun";

  return (
    <form
      action={aksiForm}
      onSubmit={(event) => {
        event.preventDefault();
        if (sedangMenggeser) {
          return;
        }
        onJalankan(aksi, idAnggota, arah);
      }}
    >
      <button
        type="submit"
        aria-disabled={sedangMenggeser || undefined}
        aria-label={labelAkses}
        data-geser-id={idAnggota}
        data-geser-arah={arah}
        className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border px-3.5 text-label transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
          sedangMenggeser
            ? "border-hairline bg-surface-tray text-on-surface-variant"
            : "border-outline bg-surface-card text-on-surface hover:bg-surface-tray active:border-on-surface"
        }`}
      >
        {arah === "naik" ? <IkonPanahNaik /> : <IkonPanahTurun />}
        <span>{teksTampil}</span>
      </button>
    </form>
  );
}

function TombolGeserRedup({
  idAnggota,
  nama,
  arah,
}: {
  idAnggota: string;
  nama: string;
  arah: ArahGeser;
}) {
  const labelAkses =
    arah === "naik"
      ? `Naikkan ${nama} satu posisi`
      : `Turunkan ${nama} satu posisi`;

  return (
    <button
      type="button"
      aria-disabled="true"
      aria-label={labelAkses}
      data-geser-id={idAnggota}
      data-geser-arah={arah}
      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-hairline bg-surface-tray px-3.5 text-label text-on-surface-variant"
    >
      {arah === "naik" ? <IkonPanahNaik /> : <IkonPanahTurun />}
      <span>{arah === "naik" ? "Naik" : "Turun"}</span>
    </button>
  );
}

interface BarisAnggotaProps {
  entri: ItemAnggotaAdmin;
  tampilkanUrutan: boolean;
  posisi?: number;
  totalDalamKelompok?: number;
  sedangMenggeser: boolean;
  tombolSedangJalan: { id: string; arah: ArahGeser } | null;
  onJalankanGeser: (
    aksi: AksiGeserAnggota,
    idAnggota: string,
    arah: ArahGeser,
  ) => void;
}

function BarisAnggota({
  entri,
  tampilkanUrutan,
  posisi,
  totalDalamKelompok,
  sedangMenggeser,
  tombolSedangJalan,
  onJalankanGeser,
}: BarisAnggotaProps) {
  const { anggota, aksiHapus, aksiNaik, aksiTurun } = entri;
  const teksJabatan = labelJabatan(anggota.jabatan, anggota.komisi);
  const adalahPalingAtas = posisi === 1;
  const adalahPalingBawah =
    posisi !== undefined &&
    totalDalamKelompok !== undefined &&
    posisi === totalDalamKelompok;

  const naikAktif =
    tombolSedangJalan?.id === anggota.id && tombolSedangJalan.arah === "naik";
  const turunAktif =
    tombolSedangJalan?.id === anggota.id && tombolSedangJalan.arah === "turun";

  return (
    <li>
      <article className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg md:flex-row md:items-center md:justify-between md:gap-space-lg">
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
              {tampilkanUrutan &&
              posisi !== undefined &&
              totalDalamKelompok !== undefined ? (
                <span className="inline-flex h-6 items-center rounded-pill bg-tint px-2.5 font-sans text-caption font-medium tabular-nums lining-nums text-primary">
                  Urutan {posisi} dari {totalDalamKelompok}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          {tampilkanUrutan ? (
            <>
              {adalahPalingAtas || !aksiNaik ? (
                <TombolGeserRedup
                  idAnggota={anggota.id}
                  nama={anggota.nama}
                  arah="naik"
                />
              ) : (
                <TombolGeserForm
                  idAnggota={anggota.id}
                  nama={anggota.nama}
                  arah="naik"
                  aksi={aksiNaik}
                  sedangMenggeser={sedangMenggeser}
                  adalahTombolAktif={naikAktif}
                  onJalankan={onJalankanGeser}
                />
              )}

              {adalahPalingBawah || !aksiTurun ? (
                <TombolGeserRedup
                  idAnggota={anggota.id}
                  nama={anggota.nama}
                  arah="turun"
                />
              ) : (
                <TombolGeserForm
                  idAnggota={anggota.id}
                  nama={anggota.nama}
                  arah="turun"
                  aksi={aksiTurun}
                  sedangMenggeser={sedangMenggeser}
                  adalahTombolAktif={turunAktif}
                  onJalankan={onJalankanGeser}
                />
              )}
            </>
          ) : null}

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
  const [sedangMenggeser, mulaiTransisi] = useTransition();
  const [tombolSedangJalan, setTombolSedangJalan] = useState<{
    id: string;
    arah: ArahGeser;
  } | null>(null);
  const [statusGeser, setStatusGeser] = useState<StatusGeserAnggota | null>(
    null,
  );
  const [kunciFokus, setKunciFokus] = useState(0);

  const wadahRef = useRef<HTMLDivElement>(null);
  const targetFokusRef = useRef<{ id: string; arah: ArahGeser } | null>(null);

  useEffect(() => {
    if (sedangMenggeser || !targetFokusRef.current || !wadahRef.current) {
      return;
    }

    const target = targetFokusRef.current;
    targetFokusRef.current = null;

    const tombolDaftar = wadahRef.current.querySelectorAll<HTMLButtonElement>(
      "button[data-geser-id]",
    );
    for (const tombol of tombolDaftar) {
      if (
        tombol.dataset.geserId === target.id &&
        tombol.dataset.geserArah === target.arah
      ) {
        tombol.focus({ preventScroll: true });
        const batas = tombol.getBoundingClientRect();
        if (batas.top < 0 || batas.bottom > window.innerHeight) {
          tombol.scrollIntoView({ block: "nearest" });
        }
        break;
      }
    }
  }, [kunciFokus, sedangMenggeser, item]);

  function jalankanGeser(
    aksi: AksiGeserAnggota,
    idAnggota: string,
    arah: ArahGeser,
  ) {
    if (sedangMenggeser) {
      return;
    }

    targetFokusRef.current = { id: idAnggota, arah };
    setTombolSedangJalan({ id: idAnggota, arah });

    mulaiTransisi(async () => {
      try {
        const hasil = await aksi(
          statusGeser ?? STATUS_GESER_AWAL,
          new FormData(),
        );
        setStatusGeser(hasil);
      } catch {
        setStatusGeser({
          status: "galat",
          pesan: "Tidak dapat mengubah urutan saat ini. Coba lagi nanti.",
          idAnggota,
          arah,
        });
      } finally {
        setTombolSedangJalan(null);
        setKunciFokus((nilai) => nilai + 1);
      }
    });
  }

  const struktur = kelompokkanAnggota(item);
  const daftarPencarianDatar = [
    ...struktur.pimpinan,
    ...struktur.komisi.flatMap((kelompok) => [
      ...kelompok.ketua,
      ...kelompok.anggota,
    ]),
  ];

  const pesanStatus =
    statusGeser && statusGeser.status !== "galat" && statusGeser.pesan
      ? statusGeser
      : null;
  const pesanGalat =
    statusGeser && statusGeser.status === "galat" && statusGeser.pesan
      ? statusGeser.pesan
      : null;

  return (
    <div ref={wadahRef}>
      <div role="status" aria-live="polite">
        {pesanStatus ? (
          <div
            className={`mb-space-base rounded-md border px-space-base py-space-md text-label ${
              pesanStatus.status === "sukses"
                ? "border-success/25 bg-success-container text-success"
                : "border-hairline-strong bg-surface-tray text-on-surface"
            }`}
          >
            {pesanStatus.pesan}
          </div>
        ) : null}
      </div>

      {pesanGalat ? (
        <div
          role="alert"
          className="mb-space-base flex items-start gap-space-sm rounded-md border border-error/25 bg-error-container px-space-base py-space-md text-label text-error"
        >
          <IkonGalatKecil />
          <span>{pesanGalat}</span>
        </div>
      ) : null}

      {modePencarian ? (
        <section aria-labelledby="judul-hasil-cari-anggota">
          <h2 id="judul-hasil-cari-anggota" className="sr-only">
            Hasil pencarian anggota
          </h2>
          <p className="mb-space-base rounded-md border border-hairline bg-surface-tray px-space-base py-space-md text-label text-on-surface">
            Urutan hanya bisa diatur saat pencarian dikosongkan.
          </p>

          <ul role="list" className="list-none space-y-space-md">
            {daftarPencarianDatar.map((entri) => (
              <BarisAnggota
                key={entri.anggota.id}
                entri={entri}
                tampilkanUrutan={false}
                sedangMenggeser={sedangMenggeser}
                tombolSedangJalan={tombolSedangJalan}
                onJalankanGeser={jalankanGeser}
              />
            ))}
          </ul>
        </section>
      ) : (
        <div className="space-y-space-xl">
          <section aria-labelledby="kelompok-pimpinan-admin">
            <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm">
              <h2
                id="kelompok-pimpinan-admin"
                className="font-heading text-title text-on-surface"
              >
                Pimpinan
              </h2>
              <span className="inline-flex h-7 items-center rounded-pill bg-surface-tray px-3 font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant">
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
                  <BarisAnggota
                    key={entri.anggota.id}
                    entri={entri}
                    tampilkanUrutan={false}
                    sedangMenggeser={sedangMenggeser}
                    tombolSedangJalan={tombolSedangJalan}
                    onJalankanGeser={jalankanGeser}
                  />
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
              <section key={kelompok.nomor} aria-labelledby={idHeading}>
                <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm">
                  <h2
                    id={idHeading}
                    className="font-heading text-title text-on-surface"
                  >
                    {labelKelompok}
                  </h2>
                  <span className="inline-flex h-7 items-center rounded-pill bg-surface-tray px-3 font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant">
                    {totalKelompok} anggota
                  </span>
                </div>

                {totalKelompok === 0 ? (
                  <div className="rounded-lg border border-hairline bg-surface-card px-space-base py-space-lg text-body text-on-surface-variant">
                    Belum ada anggota di {labelKelompok}.
                  </div>
                ) : (
                  <ul role="list" className="list-none space-y-space-md">
                    {kelompok.ketua.map((entri) => (
                      <BarisAnggota
                        key={entri.anggota.id}
                        entri={entri}
                        tampilkanUrutan={false}
                        sedangMenggeser={sedangMenggeser}
                        tombolSedangJalan={tombolSedangJalan}
                        onJalankanGeser={jalankanGeser}
                      />
                    ))}

                    {kelompok.anggota.map((entri, indeks) => (
                      <BarisAnggota
                        key={entri.anggota.id}
                        entri={entri}
                        tampilkanUrutan={true}
                        posisi={indeks + 1}
                        totalDalamKelompok={kelompok.anggota.length}
                        sedangMenggeser={sedangMenggeser}
                        tombolSedangJalan={tombolSedangJalan}
                        onJalankanGeser={jalankanGeser}
                      />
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
