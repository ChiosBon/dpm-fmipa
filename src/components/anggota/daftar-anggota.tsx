"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { FotoAnggota } from "@/components/foto-anggota";
import { namaKomisi, URUTAN_NOMOR_KOMISI } from "@/content/komisi";
import { validasiUrlFotoAnggota } from "@/lib/berkas";
import type { StrukturAnggotaParlemen } from "@/lib/data/anggota";
import { labelJabatan } from "@/lib/label";
import type { Anggota, NomorKomisi } from "@/lib/tipe";

type FilterAnggota = "semua" | "pimpinan" | NomorKomisi;

interface OpsiFilter {
  nilai: FilterAnggota;
  label: string;
}

const DAFTAR_FILTER: readonly OpsiFilter[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "pimpinan", label: "Pimpinan" },
  ...URUTAN_NOMOR_KOMISI.map((nomor) => ({
    nilai: nomor as FilterAnggota,
    label: namaKomisi(nomor),
  })),
];

function formatNomorUrut(nomor: NomorKomisi): string {
  return `0${nomor}`;
}

function KartuPimpinan({ anggota }: { anggota: Anggota }) {
  const jabatanTeks = labelJabatan(anggota.jabatan, anggota.komisi);

  return (
    <div className="min-w-0 rounded-xl bg-surface-tray p-2">
      <article className="flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-lg">
        <FotoAnggota
          fotoUrl={validasiUrlFotoAnggota(anggota.foto_url)}
          nama={anggota.nama}
          jabatan={jabatanTeks}
          ukuran="besar"
        />
        <div className="mt-space-base flex flex-1 flex-col gap-space-xs text-left">
          <h3 className="line-clamp-2 break-words font-heading text-title-sm text-on-surface">
            {anggota.nama}
          </h3>
          <p className="text-label text-on-surface-variant">{jabatanTeks}</p>
        </div>
      </article>
    </div>
  );
}

function KartuAnggotaKomisi({ anggota }: { anggota: Anggota }) {
  const jabatanTeks = labelJabatan(anggota.jabatan, anggota.komisi);
  const adalahKetua = anggota.jabatan === "ketua_komisi";

  return (
    <article className="flex h-full min-w-0 flex-col rounded-md border border-hairline bg-surface p-2.5 sm:rounded-lg sm:p-3.5">
      <FotoAnggota
        fotoUrl={validasiUrlFotoAnggota(anggota.foto_url)}
        nama={anggota.nama}
        jabatan={jabatanTeks}
        ukuran="standar"
      />
      <div className="mt-space-md flex flex-1 flex-col gap-space-xs text-left">
        <h4 className="line-clamp-2 break-words font-heading text-[15px] leading-[1.3] font-semibold tracking-[-0.01em] text-on-surface sm:text-title-sm">
          {anggota.nama}
        </h4>
        <p
          className={
            adalahKetua
              ? "text-caption font-medium text-primary sm:text-label"
              : "text-caption text-on-surface-variant sm:text-label"
          }
        >
          {jabatanTeks}
        </p>
      </div>
    </article>
  );
}

export function DaftarAnggota({ data }: { data: StrukturAnggotaParlemen }) {
  const [filterAktif, setFilterAktif] = useState<FilterAnggota>("semua");
  const [komisiTerbuka, setKomisiTerbuka] = useState<Set<NomorKomisi>>(
    () => new Set<NomorKomisi>([1]),
  );
  const [pesanStatus, setPesanStatus] = useState("");
  const tombolKomisiRefs = useRef<
    Partial<Record<NomorKomisi, HTMLButtonElement | null>>
  >({});

  const semuaKosong =
    data.pimpinan.length === 0 &&
    data.komisi.every((k) => !k.ketua && k.anggota.length === 0);

  if (semuaKosong) {
    return (
      <div className="mx-auto max-w-[560px] rounded-xl bg-surface-tray p-2">
        <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
          <p className="font-heading text-title-sm text-on-surface">
            Data anggota parlemen belum tersedia
          </p>
          <p className="mt-space-sm text-body text-on-surface-variant">
            Susunan pimpinan dan komisi akan ditampilkan di sini setelah data
            kepengurusan ditambahkan.
          </p>
        </div>
      </div>
    );
  }

  const tampilPimpinan = filterAktif === "semua" || filterAktif === "pimpinan";
  const tampilBagianKomisi = filterAktif !== "pimpinan";
  const daftarKomisiTerlihat = data.komisi
    .filter((k) => filterAktif === "semua" || filterAktif === k.nomor)
    .map((k) => k.nomor);

  function pilihFilter(nilai: FilterAnggota) {
    setFilterAktif(nilai);

    if (nilai === "semua") {
      setKomisiTerbuka(new Set<NomorKomisi>([1]));
      setPesanStatus("Menampilkan Pimpinan dan semua komisi.");
      return;
    }

    if (nilai === "pimpinan") {
      setPesanStatus("Menampilkan Pimpinan.");
      return;
    }

    setKomisiTerbuka(new Set<NomorKomisi>([nilai]));
    setPesanStatus(`Menampilkan ${namaKomisi(nilai)}.`);
  }

  function ubahStatusKomisi(nomor: NomorKomisi) {
    setKomisiTerbuka((sebelumnya) => {
      const berikutnya = new Set(sebelumnya);
      if (berikutnya.has(nomor)) {
        berikutnya.delete(nomor);
      } else {
        berikutnya.add(nomor);
      }
      return berikutnya;
    });
  }

  function tanganiTombolArahKomisi(
    event: KeyboardEvent<HTMLButtonElement>,
    nomorSaatIni: NomorKomisi,
  ) {
    const indeksSaatIni = daftarKomisiTerlihat.indexOf(nomorSaatIni);
    if (indeksSaatIni === -1 || daftarKomisiTerlihat.length <= 1) {
      return;
    }

    let indeksTujuan: number | null = null;
    if (event.key === "ArrowDown") {
      indeksTujuan = (indeksSaatIni + 1) % daftarKomisiTerlihat.length;
    } else if (event.key === "ArrowUp") {
      indeksTujuan =
        (indeksSaatIni - 1 + daftarKomisiTerlihat.length) %
        daftarKomisiTerlihat.length;
    } else if (event.key === "Home") {
      indeksTujuan = 0;
    } else if (event.key === "End") {
      indeksTujuan = daftarKomisiTerlihat.length - 1;
    }

    if (indeksTujuan !== null) {
      event.preventDefault();
      const nomorTujuan = daftarKomisiTerlihat[indeksTujuan];
      tombolKomisiRefs.current[nomorTujuan]?.focus();
    }
  }

  return (
    <div>
      <div className="mb-space-xl md:mb-space-xxl">
        <div
          role="group"
          aria-label="Filter bagian anggota parlemen"
          className="flex flex-wrap items-center gap-space-sm"
        >
          {DAFTAR_FILTER.map((opsi) => {
            const terpilih = filterAktif === opsi.nilai;
            return (
              <button
                key={String(opsi.nilai)}
                type="button"
                aria-pressed={terpilih}
                onClick={() => pilihFilter(opsi.nilai)}
                className={`inline-flex min-h-11 items-center justify-center rounded-pill border px-4 text-label whitespace-nowrap transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                  terpilih
                    ? "border-primary/25 bg-tint font-semibold text-primary"
                    : "border-transparent bg-surface-tray text-on-surface hover:border-hairline-strong hover:bg-surface-card active:border-primary/25 active:bg-tint active:text-primary"
                }`}
              >
                {opsi.label}
              </button>
            );
          })}
        </div>

        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {pesanStatus}
        </p>
      </div>

      <section
        aria-labelledby="judul-pimpinan"
        hidden={!tampilPimpinan}
        className={
          tampilPimpinan
            ? tampilBagianKomisi
              ? "mb-space-xxl md:mb-space-xxxl"
              : ""
            : "hidden"
        }
      >
        <div className="mb-space-lg">
          <h2
            id="judul-pimpinan"
            className="font-heading text-title text-on-surface"
          >
            Pimpinan
          </h2>
        </div>

        {data.pimpinan.length === 0 ? (
          <div className="rounded-xl bg-surface-tray p-2">
            <div className="rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
              <p className="text-body text-on-surface-variant">
                Belum ada data pimpinan untuk periode ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-space-base sm:grid-cols-2 sm:gap-space-lg md:grid-cols-3">
            {data.pimpinan.map((orang) => (
              <KartuPimpinan key={orang.id} anggota={orang} />
            ))}
          </div>
        )}
      </section>

      <section
        aria-labelledby="judul-komisi"
        hidden={!tampilBagianKomisi}
        className={tampilBagianKomisi ? "" : "hidden"}
      >
        <div className="mb-space-lg">
          <h2
            id="judul-komisi"
            className="font-heading text-title text-on-surface"
          >
            Komisi
          </h2>
        </div>

        <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
          <div className="overflow-hidden rounded-lg border border-hairline bg-surface-card">
            {data.komisi.map((komisi) => {
              const tampil =
                filterAktif === "semua" || filterAktif === komisi.nomor;
              const terbuka = komisiTerbuka.has(komisi.nomor);
              const adalahPertamaTerlihat =
                daftarKomisiTerlihat[0] === komisi.nomor;
              const daftarOrang = komisi.ketua
                ? [komisi.ketua, ...komisi.anggota]
                : komisi.anggota;
              const totalAnggota = daftarOrang.length;
              const tombolId = `tombol-komisi-${komisi.nomor}`;
              const panelId = `panel-komisi-${komisi.nomor}`;

              return (
                <div
                  key={komisi.nomor}
                  hidden={!tampil}
                  className={
                    tampil
                      ? `relative ${adalahPertamaTerlihat ? "" : "border-t border-hairline"}`
                      : "hidden"
                  }
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-primary transition-opacity duration-[320ms] ease-clearday motion-reduce:transition-none ${
                      terbuka ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <h3 className="m-0">
                    <button
                      ref={(el) => {
                        tombolKomisiRefs.current[komisi.nomor] = el;
                      }}
                      id={tombolId}
                      type="button"
                      aria-expanded={terbuka}
                      aria-controls={panelId}
                      onClick={() => ubahStatusKomisi(komisi.nomor)}
                      onKeyDown={(event) =>
                        tanganiTombolArahKomisi(event, komisi.nomor)
                      }
                      className="group flex min-h-16 w-full items-center justify-between gap-space-md px-space-base py-space-base text-left transition-colors duration-150 ease-clearday hover:bg-surface-tray focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none sm:px-space-lg sm:py-5"
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-space-md sm:gap-space-base">
                        <span
                          aria-hidden="true"
                          className={`shrink-0 font-sans text-label font-medium tabular-nums lining-nums transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                            terbuka ? "text-primary" : "text-on-surface-variant"
                          }`}
                        >
                          {formatNomorUrut(komisi.nomor)}
                        </span>

                        <span className="flex min-w-0 flex-wrap items-center gap-x-space-sm gap-y-1">
                          <span className="font-heading text-title-sm text-on-surface">
                            {namaKomisi(komisi.nomor)}
                          </span>
                          <span className="inline-flex h-6 items-center rounded-pill bg-surface-tray px-2.5 font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant group-hover:bg-surface-card">
                            {totalAnggota} anggota
                          </span>
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                          terbuka
                            ? "bg-primary text-on-primary"
                            : "bg-surface-tray text-on-surface group-hover:bg-surface-card group-active:bg-tint"
                        }`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          aria-hidden="true"
                          className={`transition-transform duration-[320ms] ease-clearday motion-reduce:transition-none ${
                            terbuka ? "rotate-[135deg]" : "rotate-0"
                          }`}
                        >
                          <path d="M8 3.25V12.75M3.25 8H12.75" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={tombolId}
                    aria-hidden={!terbuka}
                    inert={!terbuka}
                    className={`grid transition-[grid-template-rows] duration-[320ms] ease-clearday motion-reduce:transition-none ${
                      terbuka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-hairline px-space-base py-space-base sm:px-space-lg sm:py-space-lg">
                        {daftarOrang.length === 0 ? (
                          <p className="py-space-sm text-body text-on-surface-variant">
                            Belum ada data anggota untuk komisi ini.
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 gap-space-md sm:gap-space-base md:grid-cols-3 lg:grid-cols-4 lg:gap-space-lg">
                            {daftarOrang.map((orang) => (
                              <KartuAnggotaKomisi
                                key={orang.id}
                                anggota={orang}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
