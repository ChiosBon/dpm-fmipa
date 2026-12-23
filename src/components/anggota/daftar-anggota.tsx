"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { PotretAnggota } from "@/components/anggota/potret-anggota";
import { UngkapGulir } from "@/components/beranda/ungkap-gulir";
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

const ANGKA_ROMAWI: Record<NomorKomisi, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
};

function angkaRomawiKomisi(nomor: NomorKomisi): string {
  return ANGKA_ROMAWI[nomor];
}

function kelasGridKomisi(jumlahKolomDesktop: number): string {
  if (jumlahKolomDesktop <= 1) {
    return "mx-auto grid max-w-[300px] grid-cols-1 sm:mx-0";
  }
  if (jumlahKolomDesktop === 2) {
    return "grid max-w-[660px] grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-x-7 xl:gap-x-8";
  }
  if (jumlahKolomDesktop === 3) {
    return "grid grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-7 xl:gap-x-8";
  }
  return "grid grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12 xl:gap-x-8";
}

function KartuPimpinan({
  anggota,
  adalahKetuaUtama,
  kelasPodium,
}: {
  anggota: Anggota;
  adalahKetuaUtama: boolean;
  kelasPodium: string;
}) {
  const jabatanTeks = labelJabatan(anggota.jabatan, anggota.komisi);

  return (
    <div
      className={`min-w-0 rounded-[28px] p-2 transition-transform duration-200 ease-clearday hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        adalahKetuaUtama
          ? "bg-[linear-gradient(155deg,#dcebfd_0%,#eef5ff_100%)] shadow-[0_24px_48px_-18px_rgba(18,87,227,0.22)]"
          : "bg-surface-tray"
      } ${kelasPodium}`}
    >
      <article
        className={`group flex h-full flex-col rounded-[22px] border bg-surface-card p-4 sm:p-5 ${
          adalahKetuaUtama ? "border-[#c7ddfc]" : "border-hairline"
        }`}
      >
        <PotretAnggota
          fotoUrl={validasiUrlFotoAnggota(anggota.foto_url)}
          nama={anggota.nama}
          jabatan={jabatanTeks}
          varian={adalahKetuaUtama ? "pimpinan-utama" : "pimpinan"}
        />

        <div className="mt-4 flex flex-1 flex-col items-center text-center">
          <span
            className={`inline-flex items-center rounded-pill px-3 py-1 text-[12px] font-semibold ${
              adalahKetuaUtama
                ? "bg-primary text-on-primary"
                : "bg-tint text-[#0e3a9c]"
            }`}
          >
            {jabatanTeks}
          </span>

          <h3 className="mt-2.5 line-clamp-2 break-words font-heading text-[20px] leading-[1.28] font-semibold tracking-[-0.015em] text-on-surface">
            {anggota.nama}
          </h3>

          <span
            aria-hidden="true"
            className={`mt-auto pt-3.5 ${
              adalahKetuaUtama ? "text-primary" : "text-[#c7d9f5]"
            }`}
          >
            <span className="block h-[2.5px] w-9 rounded-full bg-current" />
          </span>
        </div>
      </article>
    </div>
  );
}

function KartuAnggotaKomisi({
  anggota,
  indeks,
  jumlahKolomDesktop,
}: {
  anggota: Anggota;
  indeks: number;
  jumlahKolomDesktop: number;
}) {
  const jabatanTeks = labelJabatan(anggota.jabatan, anggota.komisi);
  const adalahKetua = anggota.jabatan === "ketua_komisi";
  const posisiGanjil = indeks % 2 === 1;

  const butuhPemisahSm = indeks % 2 !== 0;
  const butuhPemisahLg =
    jumlahKolomDesktop > 1 && indeks % jumlahKolomDesktop !== 0;

  let kelasPemisah: string | null = null;
  if (butuhPemisahSm && butuhPemisahLg) {
    kelasPemisah = "hidden sm:block";
  } else if (butuhPemisahSm) {
    kelasPemisah = "hidden sm:block lg:hidden";
  } else if (butuhPemisahLg) {
    kelasPemisah = "hidden lg:block";
  }

  return (
    <article className="group relative flex h-full min-w-0 flex-col justify-between gap-4 sm:gap-5">
      {kelasPemisah && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-2 bottom-2 -left-7 w-7 text-[#c7d9f5] xl:-left-8 xl:w-8 ${kelasPemisah}`}
        >
          <svg
            viewBox="0 0 28 100"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <line
              x1="25"
              y1="2"
              x2="3"
              y2="98"
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </span>
      )}

      <div className={posisiGanjil ? "order-1 sm:order-2" : "order-1"}>
        <PotretAnggota
          fotoUrl={validasiUrlFotoAnggota(anggota.foto_url)}
          nama={anggota.nama}
          jabatan={jabatanTeks}
          varian={adalahKetua ? "komisi-ketua" : "komisi-anggota"}
        />
      </div>

      <div
        className={`flex min-h-[76px] flex-col justify-start gap-2 text-left ${
          posisiGanjil ? "order-2 sm:order-1 sm:pl-3" : "order-2 sm:pr-3"
        }`}
      >
        <h4
          className={`line-clamp-2 break-words font-heading text-[18px] leading-[1.28] font-semibold tracking-[-0.015em] sm:text-[19px] ${
            adalahKetua ? "text-[#0e3a9c]" : "text-primary"
          }`}
        >
          {anggota.nama}
        </h4>

        <span
          aria-hidden="true"
          className={`block rounded-full ${
            adalahKetua
              ? "h-[2.5px] w-9 bg-primary"
              : "h-[2px] w-7 bg-[#b9d4fa]"
          }`}
        />

        {adalahKetua ? (
          <p className="inline-flex w-fit items-center rounded-pill bg-primary px-2.5 py-0.5 text-[12px] font-semibold text-on-primary">
            {jabatanTeks}
          </p>
        ) : (
          <p className="text-[13.5px] leading-[1.45] font-medium text-[#475569]">
            {jabatanTeks}
          </p>
        )}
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
      <div className="relative z-20 mx-auto -mt-10 max-w-[560px] rounded-[28px] bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md md:-mt-12">
        <div className="rounded-[22px] border border-[#dce8fb] bg-surface-card px-space-lg py-space-xl text-center">
          <p className="font-heading text-title-sm text-on-surface">
            Data anggota parlemen belum tersedia
          </p>
          <p className="mt-space-sm text-body text-[#475569]">
            Susunan pimpinan dan komisi akan ditampilkan di sini setelah data
            kepengurusan ditambahkan.
          </p>
        </div>
      </div>
    );
  }

  const jumlahPerKomisi = new Map<NomorKomisi, number>(
    data.komisi.map((k) => [
      k.nomor,
      (k.ketua ? 1 : 0) + k.anggota.length,
    ]),
  );
  const totalPimpinan = data.pimpinan.length;
  const totalSemua =
    totalPimpinan +
    data.komisi.reduce(
      (acc, k) => acc + (jumlahPerKomisi.get(k.nomor) ?? 0),
      0,
    );

  function jumlahUntukFilter(nilai: FilterAnggota): number {
    if (nilai === "semua") {
      return totalSemua;
    }
    if (nilai === "pimpinan") {
      return totalPimpinan;
    }
    return jumlahPerKomisi.get(nilai) ?? 0;
  }

  const totalDitampilkan = jumlahUntukFilter(filterAktif);
  const tampilPimpinan = filterAktif === "semua" || filterAktif === "pimpinan";
  const tampilBagianKomisi = filterAktif !== "pimpinan";
  const daftarKomisiTerlihat = data.komisi
    .filter((k) => filterAktif === "semua" || filterAktif === k.nomor)
    .map((k) => k.nomor);

  const semuaKomisiTerlihatTerbuka =
    daftarKomisiTerlihat.length > 0 &&
    daftarKomisiTerlihat.every((nomor) => komisiTerbuka.has(nomor));

  const pakaiPodiumTiga =
    data.pimpinan.length === 3 && data.pimpinan[0]?.jabatan === "ketua";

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

  function aturSemuaKomisi() {
    if (semuaKomisiTerlihatTerbuka) {
      const pertama = daftarKomisiTerlihat[0];
      setKomisiTerbuka(
        pertama ? new Set<NomorKomisi>([pertama]) : new Set<NomorKomisi>(),
      );
      setPesanStatus("Meringkas daftar komisi.");
      return;
    }
    setKomisiTerbuka(new Set<NomorKomisi>(daftarKomisiTerlihat));
    setPesanStatus("Membuka semua komisi.");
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
      {/* Bilah filter melayang di pertemuan lengkung langit Clearday */}
      <div className="relative z-20 -mt-10 mb-space-xl md:-mt-12 md:mb-space-xxl">
        <div className="rounded-[26px] bg-white/45 p-1.5 shadow-float ring-1 ring-white/60 backdrop-blur-md">
          <div className="flex flex-col gap-3 rounded-[20px] border border-[#dce8fb] bg-surface-card p-2.5 sm:p-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filter bagian anggota parlemen"
              className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            >
              {DAFTAR_FILTER.map((opsi) => {
                const terpilih = filterAktif === opsi.nilai;
                const jumlah = jumlahUntukFilter(opsi.nilai);

                return (
                  <button
                    key={String(opsi.nilai)}
                    type="button"
                    aria-pressed={terpilih}
                    onClick={() => pilihFilter(opsi.nilai)}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-3.5 text-label whitespace-nowrap transition-colors duration-150 ease-clearday motion-reduce:transition-none sm:px-4 ${
                      terpilih
                        ? "bg-primary font-semibold text-on-primary shadow-[0_8px_18px_-6px_rgba(18,87,227,0.4)]"
                        : "bg-surface text-on-surface hover:bg-surface-tray active:bg-tint active:text-primary"
                    }`}
                  >
                    <span>{opsi.label}</span>
                    <span
                      className={`inline-flex items-center justify-center rounded-pill px-1.5 py-0.5 text-[11px] font-semibold tabular-nums lining-nums ${
                        terpilih
                          ? "bg-white/20 text-white"
                          : "bg-surface-tray text-[#475569]"
                      }`}
                    >
                      {jumlah}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 px-2 text-[13px] font-medium text-[#475569] tabular-nums lining-nums">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-primary"
              />
              <span>{totalDitampilkan} anggota ditampilkan</span>
            </div>
          </div>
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

      {/* Bagian 1: Pimpinan Inti dalam komposisi podium presidium */}
      <section
        aria-labelledby="judul-pimpinan"
        hidden={!tampilPimpinan}
        className={
          tampilPimpinan
            ? tampilBagianKomisi
              ? "mb-space-xxl md:mb-[84px]"
              : ""
            : "hidden"
        }
      >
        <div className="mb-space-lg md:mb-space-xl">
          <span className="inline-flex items-center rounded-pill bg-tint px-3.5 py-1 text-[12px] font-semibold text-[#0e3a9c]">
            Pimpinan Inti
          </span>

          <h2
            id="judul-pimpinan"
            className="mt-3 font-heading text-headline text-on-surface"
          >
            Pimpinan{" "}
            <span className="whitespace-nowrap text-primary">Parlemen</span>
          </h2>

          <span
            aria-hidden="true"
            className="mt-3.5 block h-[3px] w-12 rounded-full bg-primary"
          />
        </div>

        {data.pimpinan.length === 0 ? (
          <div className="rounded-[26px] bg-surface-tray p-2">
            <div className="rounded-[20px] border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
              <p className="text-body text-[#475569]">
                Belum ada data pimpinan untuk periode ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 md:grid-cols-3 md:items-end lg:gap-space-xl">
            {data.pimpinan.map((orang, indeks) => {
              let kelasPodium = "";
              if (pakaiPodiumTiga) {
                if (indeks === 0) {
                  kelasPodium =
                    "sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[360px] md:col-span-1 md:max-w-none md:order-2 md:-translate-y-4";
                } else if (indeks === 1) {
                  kelasPodium = "md:order-1";
                } else if (indeks === 2) {
                  kelasPodium = "md:order-3";
                }
              }

              return (
                <UngkapGulir
                  key={orang.id}
                  delayMs={indeks * 75}
                  className={kelasPodium}
                >
                  <KartuPimpinan
                    anggota={orang}
                    adalahKetuaUtama={pakaiPodiumTiga && indeks === 0}
                    kelasPodium="h-full"
                  />
                </UngkapGulir>
              );
            })}
          </div>
        )}
      </section>

      {/* Bagian 2: Komisi Parlemen dengan bingkai potret jajar genjang */}
      <section
        aria-labelledby="judul-komisi"
        hidden={!tampilBagianKomisi}
        className={tampilBagianKomisi ? "" : "hidden"}
      >
        <div className="mb-space-lg flex flex-col gap-space-base sm:flex-row sm:items-end sm:justify-between md:mb-space-xl">
          <div>
            <span className="inline-flex items-center rounded-pill bg-tint px-3.5 py-1 text-[12px] font-semibold text-[#0e3a9c]">
              Alat Kelengkapan
            </span>

            <h2
              id="judul-komisi"
              className="mt-3 font-heading text-headline text-on-surface"
            >
              Komisi{" "}
              <span className="whitespace-nowrap text-primary">Parlemen</span>
            </h2>

            <span
              aria-hidden="true"
              className="mt-3.5 block h-[3px] w-12 rounded-full bg-primary"
            />
          </div>

          {filterAktif === "semua" && daftarKomisiTerlihat.length > 1 && (
            <button
              type="button"
              onClick={aturSemuaKomisi}
              className="inline-flex min-h-11 w-fit items-center justify-center rounded-pill border border-hairline bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:bg-tint active:text-primary motion-reduce:transition-none"
            >
              {semuaKomisiTerlihatTerbuka
                ? "Ringkas komisi"
                : "Buka semua komisi"}
            </button>
          )}
        </div>

        <div className="space-y-space-lg">
          {data.komisi.map((komisi) => {
            const tampil =
              filterAktif === "semua" || filterAktif === komisi.nomor;
            const terbuka = komisiTerbuka.has(komisi.nomor);
            const daftarOrang = komisi.ketua
              ? [komisi.ketua, ...komisi.anggota]
              : komisi.anggota;
            const totalAnggota = daftarOrang.length;
            const jumlahKolomDesktop =
              totalAnggota <= 1
                ? 1
                : totalAnggota === 2
                  ? 2
                  : totalAnggota === 3
                    ? 3
                    : 4;
            const tombolId = `tombol-komisi-${komisi.nomor}`;
            const panelId = `panel-komisi-${komisi.nomor}`;

            return (
              <div
                key={komisi.nomor}
                hidden={!tampil}
                className={tampil ? undefined : "hidden"}
              >
                <UngkapGulir delayMs={Math.min(komisi.nomor - 1, 3) * 55}>
                  <div className="rounded-[28px] bg-surface-tray p-1.5 sm:p-2">
                <div className="overflow-hidden rounded-[22px] border border-hairline bg-surface-card">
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
                      className="group flex min-h-[72px] w-full items-center justify-between gap-space-md px-space-base py-4 text-left transition-colors duration-150 ease-clearday hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none sm:px-7 sm:py-5"
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] font-heading text-[16px] font-semibold transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                            terbuka
                              ? "bg-primary text-on-primary"
                              : "bg-tint text-[#0e3a9c]"
                          }`}
                        >
                          {angkaRomawiKomisi(komisi.nomor)}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span
                              className={`font-heading text-[20px] leading-[1.2] font-semibold tracking-[-0.02em] sm:text-[22px] ${
                                terbuka ? "text-primary" : "text-on-surface"
                              }`}
                            >
                              {namaKomisi(komisi.nomor)}
                            </span>

                            <span className="inline-flex h-6 items-center rounded-pill bg-surface-tray px-2.5 font-sans text-[12px] font-medium tabular-nums lining-nums text-[#475569] whitespace-nowrap">
                              {totalAnggota} anggota
                            </span>
                          </span>

                          {komisi.ketua && (
                            <span className="mt-0.5 block truncate text-[13px] font-normal text-[#475569] sm:text-[13.5px]">
                              Ketua: {komisi.ketua.nama}
                            </span>
                          )}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill transition-colors duration-150 ease-clearday motion-reduce:transition-none ${
                          terbuka
                            ? "bg-primary text-on-primary"
                            : "bg-surface-tray text-on-surface group-hover:bg-tint group-hover:text-primary"
                        }`}
                      >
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
                          className={`transition-transform duration-[320ms] ease-clearday motion-reduce:transition-none ${
                            terbuka ? "rotate-180" : "rotate-0"
                          }`}
                        >
                          <path d="M4 6l4 4 4-4" />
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
                      <div className="border-t border-hairline bg-surface-card px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-11">
                        {daftarOrang.length === 0 ? (
                          <p className="py-space-sm text-body text-[#475569]">
                            Belum ada data anggota untuk komisi ini.
                          </p>
                        ) : (
                          <div className={kelasGridKomisi(jumlahKolomDesktop)}>
                            {daftarOrang.map((orang, indeks) => (
                              <KartuAnggotaKomisi
                                key={orang.id}
                                anggota={orang}
                                indeks={indeks}
                                jumlahKolomDesktop={jumlahKolomDesktop}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                  </div>
                </UngkapGulir>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
