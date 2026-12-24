"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import type {
  HasilIzinUnggahFoto,
  StatusFormKomisi,
} from "@/app/admin/(panel)/anggota/actions";
import { FotoAnggota } from "@/components/foto-anggota";
import { namaKomisi, URUTAN_NOMOR_KOMISI } from "@/content/komisi";
import {
  BATAS_UKURAN_GAMBAR_BYTES,
  BUCKET_FOTO_ANGGOTA,
  deteksiTipeGambar,
  mimeDariTipeGambar,
  type TipeGambarDiizinkan,
} from "@/lib/gambar-unggah";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/browser";
import type { NomorKomisi } from "@/lib/tipe";
import { PANJANG_MAKS_NAMA } from "@/lib/validasi/anggota";

export interface DataAnggotaKomisiAwal {
  id: string;
  nama: string;
  fotoUrl: string | null;
}

export interface FormKomisiAnggotaProps {
  nomorKomisi: NomorKomisi;
  dataAwal: {
    ketua: DataAnggotaKomisiAwal | null;
    anggota: DataAnggotaKomisiAwal[];
  };
  action: (
    state: StatusFormKomisi,
    formData: FormData,
  ) => Promise<StatusFormKomisi>;
  mintaIzinUnggahFoto: (
    tipe: TipeGambarDiizinkan,
  ) => Promise<HasilIzinUnggahFoto>;
}

interface BarisKomisiLokal {
  kunciLokal: string;
  id: string | null;
  nama: string;
  komisiTujuan: NomorKomisi;
  fotoUrlSaatIni: string | null;
  fotoBaruPath: string | null;
  pratinjauUrl: string | null;
  namaBerkasBaru: string | null;
  hapusFoto: boolean;
  sedangMengunggah: boolean;
  galatFotoKlien: string | null;
  kunciEditNama: number;
  kunciEditFoto: number;
}

interface ItemDihapusLokal {
  kunciLokal: string;
  id: string;
  nama: string;
  asalPeran: "ketua_komisi" | "anggota_komisi";
  komisiTujuan: NomorKomisi;
  fotoUrlSaatIni: string | null;
  fotoBaruPath: string | null;
  pratinjauUrl: string | null;
  namaBerkasBaru: string | null;
  hapusFoto: boolean;
}

const STATUS_AWAL: StatusFormKomisi = {};

function buatBarisDariData(
  data: DataAnggotaKomisiAwal,
  nomorKomisi: NomorKomisi,
): BarisKomisiLokal {
  return {
    kunciLokal: data.id,
    id: data.id,
    nama: data.nama,
    komisiTujuan: nomorKomisi,
    fotoUrlSaatIni: data.fotoUrl,
    fotoBaruPath: null,
    pratinjauUrl: null,
    namaBerkasBaru: null,
    hapusFoto: false,
    sedangMengunggah: false,
    galatFotoKlien: null,
    kunciEditNama: 0,
    kunciEditFoto: 0,
  };
}

function petakanGalatUnggahFoto(pesanMentah: string): string {
  const rendah = pesanMentah.toLowerCase();
  if (
    rendah.includes("maximum allowed size") ||
    rendah.includes("payload too large") ||
    rendah.includes("413")
  ) {
    return "Ukuran foto melebihi batas 2 MB. Pilih foto yang lebih kecil.";
  }
  if (rendah.includes("mime") || rendah.includes("content type")) {
    return "Format foto ditolak penyimpanan. Gunakan JPG, PNG, atau WebP.";
  }
  if (
    rendah.includes("expired") ||
    rendah.includes("jwt") ||
    rendah.includes("signature") ||
    rendah.includes("token")
  ) {
    return "Izin unggah sudah kedaluwarsa. Pilih ulang foto untuk mencoba lagi.";
  }
  return "Gagal mengunggah foto ke penyimpanan. Periksa koneksi lalu coba lagi.";
}

function IkonPanahSelect() {
  return (
    <svg
      width="18"
      height="18"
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

function IkonTambah() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8 3.25v9.5M3.25 8h9.5" />
    </svg>
  );
}

interface PropsKartuBarisKomisi {
  baris: BarisKomisiLokal;
  peran: "ketua_komisi" | "anggota_komisi";
  nomorKomisi: NomorKomisi;
  labelKomisi: string;
  idDasar: string;
  kunciAksiSaatIni: number;
  sedangMenyimpan: boolean;
  galatServerBaris?: {
    nama?: string;
    foto?: string;
    umum?: string;
  };
  onAturRefNama: (kunciLokal: string, elemen: HTMLInputElement | null) => void;
  onUbahNama: (kunciLokal: string, nilai: string) => void;
  onUbahKomisi: (kunciLokal: string, komisi: NomorKomisi) => void;
  onPilihFoto: (kunciLokal: string, event: ChangeEvent<HTMLInputElement>) => void;
  onHapusFoto: (kunciLokal: string) => void;
  onTurunkanKetua: () => void;
  onJadikanKetua: (kunciLokal: string) => void;
  onHapus: (
    baris: BarisKomisiLokal,
    asalPeran: "ketua_komisi" | "anggota_komisi",
  ) => void;
}

function KartuBarisKomisi({
  baris,
  peran,
  nomorKomisi,
  labelKomisi,
  idDasar,
  kunciAksiSaatIni,
  sedangMenyimpan,
  galatServerBaris,
  onAturRefNama,
  onUbahNama,
  onUbahKomisi,
  onPilihFoto,
  onHapusFoto,
  onTurunkanKetua,
  onJadikanKetua,
  onHapus,
}: PropsKartuBarisKomisi) {
  const idNama = `${idDasar}-nama-${baris.kunciLokal}`;
  const idKomisi = `${idDasar}-komisi-${baris.kunciLokal}`;
  const idFoto = `${idDasar}-foto-${baris.kunciLokal}`;
  const idErrorNama = `${idDasar}-err-nama-${baris.kunciLokal}`;
  const idErrorFoto = `${idDasar}-err-foto-${baris.kunciLokal}`;

  const errorNama =
    galatServerBaris?.nama && baris.kunciEditNama < kunciAksiSaatIni
      ? galatServerBaris.nama
      : null;
  const errorFoto =
    baris.galatFotoKlien ??
    (galatServerBaris?.foto && baris.kunciEditFoto < kunciAksiSaatIni
      ? galatServerBaris.foto
      : null);
  const errorUmumBaris = galatServerBaris?.umum ?? null;

  const pindahKomisi = baris.komisiTujuan !== nomorKomisi;
  const adaFotoTersimpan = Boolean(baris.fotoUrlSaatIni) && !baris.hapusFoto;
  const adaFotoPratinjau = Boolean(baris.pratinjauUrl);
  const bisaHapusFoto = adaFotoTersimpan || adaFotoPratinjau;
  const labelAksiFoto =
    adaFotoTersimpan || adaFotoPratinjau ? "Ganti foto" : "Unggah foto";
  const adaErrorKartu = Boolean(errorNama || errorFoto || errorUmumBaris);
  const teksJabatanPratinjau =
    peran === "ketua_komisi"
      ? `Ketua ${labelKomisi}`
      : `Anggota ${labelKomisi}`;

  return (
    <article
      className={`rounded-lg border bg-surface-card p-space-base sm:p-space-lg ${
        adaErrorKartu ? "border-2 border-error" : "border-hairline"
      }`}
    >
      {errorUmumBaris ? (
        <p
          role="alert"
          className="mb-space-md flex items-start gap-1.5 rounded-md border border-error/25 bg-error-container px-3 py-2 text-caption text-error"
        >
          <IkonGalatKecil />
          <span>{errorUmumBaris}</span>
        </p>
      ) : null}

      <div className="flex flex-col gap-space-base md:flex-row md:items-start md:gap-space-lg">
        <div className="flex shrink-0 items-start gap-space-md md:w-24 md:flex-col md:items-center md:gap-space-xs">
          <div className="w-20 shrink-0 md:w-24">
            {baris.pratinjauUrl ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-hairline bg-surface-tray">
                {/* Pratinjau lokal memakai blob URL sebelum disimpan ke database. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={baris.pratinjauUrl}
                  alt={`Pratinjau foto untuk ${baris.nama.trim() || "anggota"}`}
                  width={96}
                  height={120}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <FotoAnggota
                fotoUrl={baris.hapusFoto ? null : baris.fotoUrlSaatIni}
                nama={baris.nama.trim() || "Anggota"}
                jabatan={teksJabatanPratinjau}
                ukuran="kecil"
              />
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 md:w-full md:flex-col md:items-stretch">
            <div className="relative">
              <input
                id={idFoto}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={baris.sedangMengunggah || sedangMenyimpan}
                onChange={(event) => onPilihFoto(baris.kunciLokal, event)}
                className="peer sr-only"
              />
              <label
                htmlFor={idFoto}
                aria-disabled={
                  baris.sedangMengunggah || sedangMenyimpan || undefined
                }
                className={`inline-flex min-h-11 w-full items-center justify-center rounded-pill border px-3 text-center text-caption font-medium transition-colors duration-150 ease-clearday peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary motion-reduce:transition-none ${
                  baris.sedangMengunggah || sedangMenyimpan
                    ? "cursor-not-allowed border-hairline bg-surface-tray text-on-surface-variant"
                    : "cursor-pointer border-hairline-strong bg-surface-card text-on-surface hover:bg-surface-tray"
                }`}
              >
                {baris.sedangMengunggah ? "Mengunggah..." : labelAksiFoto}
              </label>
            </div>

            {bisaHapusFoto ? (
              <button
                type="button"
                disabled={baris.sedangMengunggah || sedangMenyimpan}
                onClick={() => onHapusFoto(baris.kunciLokal)}
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline bg-surface px-3 text-caption font-medium text-on-surface-variant transition-colors duration-150 ease-clearday hover:border-error/30 hover:bg-error-container hover:text-error disabled:cursor-not-allowed motion-reduce:transition-none"
              >
                Hapus foto
              </button>
            ) : baris.hapusFoto && baris.fotoUrlSaatIni ? (
              <button
                type="button"
                disabled={sedangMenyimpan}
                onClick={() => onHapusFoto(baris.kunciLokal)}
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-tray px-3 text-caption font-medium text-on-surface transition-colors duration-150 ease-clearday hover:bg-tint hover:text-primary motion-reduce:transition-none"
              >
                Batal hapus
              </button>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-space-md">
          <div className="flex flex-wrap items-center gap-2">
            {peran === "ketua_komisi" ? (
              <span className="inline-flex h-6 items-center rounded-pill bg-tint px-2.5 text-caption font-medium text-primary">
                Ketua
              </span>
            ) : null}

            {baris.id === null ? (
              <span className="inline-flex h-6 items-center rounded-pill bg-success-container px-2.5 text-caption font-medium text-success">
                Baru
              </span>
            ) : null}

            {baris.namaBerkasBaru ? (
              <span className="truncate text-caption text-success">
                Foto siap disimpan: {baris.namaBerkasBaru}
              </span>
            ) : baris.hapusFoto && baris.fotoUrlSaatIni ? (
              <span className="text-caption text-error">
                Foto akan dihapus saat disimpan
              </span>
            ) : null}
          </div>

          {errorFoto ? (
            <p
              id={idErrorFoto}
              role="alert"
              className="flex items-start gap-1.5 text-caption text-error"
            >
              <IkonGalatKecil />
              <span>{errorFoto}</span>
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-space-base sm:grid-cols-[minmax(0,1fr)_180px]">
            <div className="min-w-0">
              <label
                htmlFor={idNama}
                className="mb-space-xs block text-label text-on-surface"
              >
                Nama
              </label>
              <input
                ref={(elemen) => onAturRefNama(baris.kunciLokal, elemen)}
                id={idNama}
                type="text"
                maxLength={PANJANG_MAKS_NAMA}
                value={baris.nama}
                disabled={sedangMenyimpan}
                onChange={(event) =>
                  onUbahNama(baris.kunciLokal, event.target.value)
                }
                aria-invalid={Boolean(errorNama) || undefined}
                aria-describedby={errorNama ? idErrorNama : undefined}
                placeholder="Nama lengkap anggota"
                className={`h-11 w-full rounded-md border bg-surface-card px-3.5 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary disabled:bg-surface-tray motion-reduce:transition-none ${
                  errorNama
                    ? "border-2 border-error"
                    : "border-outline hover:border-on-surface"
                }`}
              />
              {errorNama ? (
                <p
                  id={idErrorNama}
                  role="alert"
                  className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{errorNama}</span>
                </p>
              ) : null}
            </div>

            <div className="min-w-0">
              <label
                htmlFor={idKomisi}
                className="mb-space-xs block text-label text-on-surface"
              >
                Komisi
              </label>
              <div className="relative">
                <select
                  id={idKomisi}
                  value={String(baris.komisiTujuan)}
                  disabled={sedangMenyimpan}
                  onChange={(event) =>
                    onUbahKomisi(
                      baris.kunciLokal,
                      Number(event.target.value) as NomorKomisi,
                    )
                  }
                  className="clearday-select h-11 w-full rounded-md border border-outline bg-surface-card py-0 pr-9 pl-3.5 text-body leading-normal text-on-surface transition-colors duration-150 ease-clearday hover:border-on-surface focus-visible:border-2 focus-visible:border-primary disabled:bg-surface-tray motion-reduce:transition-none"
                >
                  {URUTAN_NOMOR_KOMISI.map((nomor) => (
                    <option key={nomor} value={String(nomor)}>
                      {namaKomisi(nomor)}
                    </option>
                  ))}
                </select>
                <IkonPanahSelect />
              </div>
            </div>
          </div>

          {pindahKomisi ? (
            <p className="rounded-md bg-tint/70 px-3 py-2 text-caption font-medium text-primary">
              {peran === "ketua_komisi"
                ? `Akan dipindah sebagai anggota ke ${namaKomisi(baris.komisiTujuan)} saat disimpan.`
                : `Dipindah ke ${namaKomisi(baris.komisiTujuan)} saat disimpan.`}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-space-sm pt-1">
            {peran === "ketua_komisi" ? (
              <button
                type="button"
                disabled={sedangMenyimpan}
                onClick={onTurunkanKetua}
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray disabled:cursor-not-allowed motion-reduce:transition-none"
              >
                Turunkan ke anggota
              </button>
            ) : !pindahKomisi ? (
              <button
                type="button"
                disabled={sedangMenyimpan}
                onClick={() => onJadikanKetua(baris.kunciLokal)}
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-primary/30 bg-tint px-4 text-label font-medium text-primary transition-colors duration-150 ease-clearday hover:bg-primary hover:text-on-primary disabled:cursor-not-allowed motion-reduce:transition-none"
              >
                Jadikan ketua
              </button>
            ) : null}

            <button
              type="button"
              disabled={sedangMenyimpan}
              onClick={() => onHapus(baris, peran)}
              className="inline-flex min-h-11 items-center justify-center rounded-pill border border-error/25 bg-surface-card px-4 text-label text-error transition-colors duration-150 ease-clearday hover:bg-error-container disabled:cursor-not-allowed motion-reduce:transition-none sm:ml-auto"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function FormKomisiAnggota({
  nomorKomisi,
  dataAwal,
  action,
  mintaIzinUnggahFoto,
}: FormKomisiAnggotaProps) {
  const [status, aksiSimpan, sedangMenyimpan] = useActionState(
    action,
    STATUS_AWAL,
  );

  const [barisKetua, setBarisKetua] = useState<BarisKomisiLokal | null>(() =>
    dataAwal.ketua ? buatBarisDariData(dataAwal.ketua, nomorKomisi) : null,
  );
  const [barisAnggota, setBarisAnggota] = useState<BarisKomisiLokal[]>(() =>
    dataAwal.anggota.map((item) => buatBarisDariData(item, nomorKomisi)),
  );
  const [daftarDihapus, setDaftarDihapus] = useState<ItemDihapusLokal[]>([]);
  const [pengumumanStatus, setPengumumanStatus] = useState("");
  const [tiketFokus, setTiketFokus] = useState(0);

  const penghitungBaruRef = useRef(0);
  const tiketUnggahRef = useRef<Map<string, number>>(new Map());
  const urlBlobRef = useRef<Set<string>>(new Set());
  const inputNamaRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const targetFokusKunciRef = useRef<string | null>(null);
  const idDasar = useId();

  const labelKomisi = namaKomisi(nomorKomisi);
  const kunciAksiSaatIni = status.kunciUlang ?? 0;

  useEffect(() => {
    const kumpulanBlob = urlBlobRef.current;
    return () => {
      for (const url of kumpulanBlob) {
        URL.revokeObjectURL(url);
      }
      kumpulanBlob.clear();
    };
  }, []);

  useEffect(() => {
    const kunci = targetFokusKunciRef.current;
    if (!kunci) {
      return;
    }
    targetFokusKunciRef.current = null;
    const elemen = inputNamaRefs.current.get(kunci);
    if (elemen) {
      elemen.focus();
      elemen.scrollIntoView({ block: "nearest" });
    }
  }, [tiketFokus]);

  function cabutUrlBlob(url: string | null) {
    if (url && urlBlobRef.current.has(url)) {
      URL.revokeObjectURL(url);
      urlBlobRef.current.delete(url);
    }
  }

  function buatKunciBaru(): string {
    penghitungBaruRef.current += 1;
    return `baru-${penghitungBaruRef.current}`;
  }

  function perbaruiBaris(
    kunciLokal: string,
    pengubah: (baris: BarisKomisiLokal) => BarisKomisiLokal,
  ) {
    setBarisKetua((sebelum) =>
      sebelum && sebelum.kunciLokal === kunciLokal
        ? pengubah(sebelum)
        : sebelum,
    );
    setBarisAnggota((sebelum) =>
      sebelum.map((baris) =>
        baris.kunciLokal === kunciLokal ? pengubah(baris) : baris,
      ),
    );
  }

  function tanganiTambahKetua() {
    if (barisKetua) {
      return;
    }
    const kunci = buatKunciBaru();
    setBarisKetua({
      kunciLokal: kunci,
      id: null,
      nama: "",
      komisiTujuan: nomorKomisi,
      fotoUrlSaatIni: null,
      fotoBaruPath: null,
      pratinjauUrl: null,
      namaBerkasBaru: null,
      hapusFoto: false,
      sedangMengunggah: false,
      galatFotoKlien: null,
      kunciEditNama: kunciAksiSaatIni,
      kunciEditFoto: kunciAksiSaatIni,
    });
    targetFokusKunciRef.current = kunci;
    setTiketFokus((nilai) => nilai + 1);
    setPengumumanStatus(`Baris baru untuk Ketua ${labelKomisi} ditambahkan.`);
  }

  function tanganiTambahAnggota() {
    const kunci = buatKunciBaru();
    const barisBaru: BarisKomisiLokal = {
      kunciLokal: kunci,
      id: null,
      nama: "",
      komisiTujuan: nomorKomisi,
      fotoUrlSaatIni: null,
      fotoBaruPath: null,
      pratinjauUrl: null,
      namaBerkasBaru: null,
      hapusFoto: false,
      sedangMengunggah: false,
      galatFotoKlien: null,
      kunciEditNama: kunciAksiSaatIni,
      kunciEditFoto: kunciAksiSaatIni,
    };
    setBarisAnggota((sebelum) => [...sebelum, barisBaru]);
    targetFokusKunciRef.current = kunci;
    setTiketFokus((nilai) => nilai + 1);
    setPengumumanStatus(`Baris anggota baru ditambahkan ke ${labelKomisi}.`);
  }

  function tanganiTurunkanKetua() {
    if (!barisKetua) {
      return;
    }
    const ketuaTurun: BarisKomisiLokal = {
      ...barisKetua,
      komisiTujuan: nomorKomisi,
    };
    const namaTampil = ketuaTurun.nama.trim() || "Ketua";
    setBarisKetua(null);
    setBarisAnggota((sebelum) => [ketuaTurun, ...sebelum]);
    setPengumumanStatus(`${namaTampil} dipindahkan ke daftar anggota komisi.`);
  }

  function tanganiJadikanKetua(kunciLokal: string) {
    const kandidat = barisAnggota.find((b) => b.kunciLokal === kunciLokal);
    if (!kandidat) {
      return;
    }
    const ketuaBaru: BarisKomisiLokal = {
      ...kandidat,
      komisiTujuan: nomorKomisi,
    };
    const sisaAnggota = barisAnggota.filter((b) => b.kunciLokal !== kunciLokal);
    const ketuaLama = barisKetua
      ? {
          ...barisKetua,
          komisiTujuan: nomorKomisi,
        }
      : null;

    setBarisKetua(ketuaBaru);
    setBarisAnggota(ketuaLama ? [ketuaLama, ...sisaAnggota] : sisaAnggota);

    const namaBaru = ketuaBaru.nama.trim() || "Anggota";
    if (ketuaLama) {
      const namaLama = ketuaLama.nama.trim() || "ketua sebelumnya";
      setPengumumanStatus(
        `${namaBaru} dijadikan Ketua ${labelKomisi}. ${namaLama} berpindah ke daftar anggota.`,
      );
    } else {
      setPengumumanStatus(`${namaBaru} dijadikan Ketua ${labelKomisi}.`);
    }
  }

  function tanganiHapusBaris(
    baris: BarisKomisiLokal,
    asalPeran: "ketua_komisi" | "anggota_komisi",
  ) {
    // Batalkan unggahan yang mungkin masih berlangsung pada baris ini.
    const tiketBaru = (tiketUnggahRef.current.get(baris.kunciLokal) ?? 0) + 1;
    tiketUnggahRef.current.set(baris.kunciLokal, tiketBaru);

    if (asalPeran === "ketua_komisi") {
      setBarisKetua(null);
    } else {
      setBarisAnggota((sebelum) =>
        sebelum.filter((item) => item.kunciLokal !== baris.kunciLokal),
      );
    }

    if (baris.id === null) {
      cabutUrlBlob(baris.pratinjauUrl);
      setPengumumanStatus("Baris anggota baru dibatalkan.");
      return;
    }

    setDaftarDihapus((sebelum) => [
      ...sebelum,
      {
        kunciLokal: baris.kunciLokal,
        id: baris.id as string,
        nama: baris.nama.trim() || "Anggota tanpa nama",
        asalPeran,
        komisiTujuan: baris.komisiTujuan,
        fotoUrlSaatIni: baris.fotoUrlSaatIni,
        fotoBaruPath: baris.fotoBaruPath,
        pratinjauUrl: baris.pratinjauUrl,
        namaBerkasBaru: baris.namaBerkasBaru,
        hapusFoto: baris.hapusFoto,
      },
    ]);
    setPengumumanStatus(
      `${baris.nama.trim() || "Anggota"} ditandai untuk dihapus saat disimpan.`,
    );
  }

  function tanganiUrungkanHapus(item: ItemDihapusLokal) {
    setDaftarDihapus((sebelum) =>
      sebelum.filter((entri) => entri.id !== item.id),
    );
    const pulihan: BarisKomisiLokal = {
      kunciLokal: item.kunciLokal,
      id: item.id,
      nama: item.nama === "Anggota tanpa nama" ? "" : item.nama,
      komisiTujuan: item.komisiTujuan,
      fotoUrlSaatIni: item.fotoUrlSaatIni,
      fotoBaruPath: item.fotoBaruPath,
      pratinjauUrl: item.pratinjauUrl,
      namaBerkasBaru: item.namaBerkasBaru,
      hapusFoto: item.hapusFoto,
      sedangMengunggah: false,
      galatFotoKlien: null,
      kunciEditNama: kunciAksiSaatIni,
      kunciEditFoto: kunciAksiSaatIni,
    };

    if (item.asalPeran === "ketua_komisi" && !barisKetua) {
      setBarisKetua(pulihan);
    } else {
      setBarisAnggota((sebelum) => [...sebelum, pulihan]);
    }
    setPengumumanStatus(`${item.nama} dikembalikan ke daftar.`);
  }

  function tanganiHapusFotoBaris(kunciLokal: string) {
    perbaruiBaris(kunciLokal, (baris) => {
      cabutUrlBlob(baris.pratinjauUrl);
      const batalkanHapus =
        baris.hapusFoto && !baris.pratinjauUrl && Boolean(baris.fotoUrlSaatIni);
      if (batalkanHapus) {
        return {
          ...baris,
          hapusFoto: false,
          galatFotoKlien: null,
          kunciEditFoto: kunciAksiSaatIni,
        };
      }
      return {
        ...baris,
        fotoBaruPath: null,
        pratinjauUrl: null,
        namaBerkasBaru: null,
        hapusFoto: Boolean(baris.fotoUrlSaatIni),
        galatFotoKlien: null,
        kunciEditFoto: kunciAksiSaatIni,
      };
    });
  }

  async function tanganiPilihFotoBaris(
    kunciLokal: string,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const input = event.target;
    const berkas = input.files?.[0];
    input.value = "";

    if (!berkas) {
      return;
    }

    const tiket = (tiketUnggahRef.current.get(kunciLokal) ?? 0) + 1;
    tiketUnggahRef.current.set(kunciLokal, tiket);

    if (berkas.size === 0) {
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        galatFotoKlien: "Berkas foto kosong. Pilih gambar yang valid.",
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    if (berkas.size > BATAS_UKURAN_GAMBAR_BYTES) {
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        galatFotoKlien: "Ukuran foto maksimal 2 MB.",
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    let awalByte: Uint8Array;
    try {
      const potongan = await berkas.slice(0, 12).arrayBuffer();
      awalByte = new Uint8Array(potongan);
    } catch {
      if (tiketUnggahRef.current.get(kunciLokal) !== tiket) {
        return;
      }
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        galatFotoKlien: "Berkas tidak dapat dibaca. Pilih ulang foto.",
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    if (tiketUnggahRef.current.get(kunciLokal) !== tiket) {
      return;
    }

    const tipe = deteksiTipeGambar(awalByte);
    if (!tipe) {
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        galatFotoKlien: "Format foto harus JPG, PNG, atau WebP.",
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    perbaruiBaris(kunciLokal, (baris) => ({
      ...baris,
      sedangMengunggah: true,
      galatFotoKlien: null,
      kunciEditFoto: kunciAksiSaatIni,
    }));
    setPengumumanStatus(`Mengunggah foto ${berkas.name}...`);

    let izin: HasilIzinUnggahFoto;
    try {
      izin = await mintaIzinUnggahFoto(tipe);
    } catch {
      if (tiketUnggahRef.current.get(kunciLokal) !== tiket) {
        return;
      }
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        sedangMengunggah: false,
        galatFotoKlien: "Tidak dapat menyiapkan unggahan foto. Coba lagi.",
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    if (tiketUnggahRef.current.get(kunciLokal) !== tiket) {
      return;
    }

    if (izin.status !== "ok") {
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        sedangMengunggah: false,
        galatFotoKlien: izin.pesan,
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    try {
      const supabase = buatKlienSupabaseBrowser();
      const mime = mimeDariTipeGambar(tipe);
      const berkasUpload =
        berkas.type === mime
          ? berkas
          : new File([berkas], izin.path, { type: mime });

      const { error } = await supabase.storage
        .from(BUCKET_FOTO_ANGGOTA)
        .uploadToSignedUrl(izin.path, izin.token, berkasUpload, {
          contentType: mime,
        });

      if (tiketUnggahRef.current.get(kunciLokal) !== tiket) {
        return;
      }

      if (error) {
        perbaruiBaris(kunciLokal, (baris) => ({
          ...baris,
          sedangMengunggah: false,
          galatFotoKlien: petakanGalatUnggahFoto(error.message),
          kunciEditFoto: kunciAksiSaatIni,
        }));
        return;
      }
    } catch {
      if (tiketUnggahRef.current.get(kunciLokal) !== tiket) {
        return;
      }
      perbaruiBaris(kunciLokal, (baris) => ({
        ...baris,
        sedangMengunggah: false,
        galatFotoKlien:
          "Gagal mengunggah foto ke penyimpanan. Periksa koneksi lalu coba lagi.",
        kunciEditFoto: kunciAksiSaatIni,
      }));
      return;
    }

    const urlBaru = URL.createObjectURL(berkas);
    urlBlobRef.current.add(urlBaru);

    perbaruiBaris(kunciLokal, (baris) => {
      cabutUrlBlob(baris.pratinjauUrl);
      return {
        ...baris,
        fotoBaruPath: izin.path,
        pratinjauUrl: urlBaru,
        namaBerkasBaru: berkas.name,
        hapusFoto: false,
        sedangMengunggah: false,
        galatFotoKlien: null,
        kunciEditFoto: kunciAksiSaatIni,
      };
    });
    setPengumumanStatus(`Foto ${berkas.name} siap disimpan.`);
  }

  const adaYangMengunggah =
    Boolean(barisKetua?.sedangMengunggah) ||
    barisAnggota.some((baris) => baris.sedangMengunggah);
  const simpanNonaktif = sedangMenyimpan || adaYangMengunggah;

  const muatanJson = JSON.stringify({
    anggota: [
      ...(barisKetua
        ? [
            {
              kunciLokal: barisKetua.kunciLokal,
              id: barisKetua.id,
              nama: barisKetua.nama,
              peran:
                barisKetua.komisiTujuan === nomorKomisi
                  ? "ketua_komisi"
                  : "anggota_komisi",
              komisiTujuan: barisKetua.komisiTujuan,
              fotoBaruPath: barisKetua.fotoBaruPath,
              hapusFoto: barisKetua.hapusFoto,
            },
          ]
        : []),
      ...barisAnggota.map((baris) => ({
        kunciLokal: baris.kunciLokal,
        id: baris.id,
        nama: baris.nama,
        peran: "anggota_komisi",
        komisiTujuan: baris.komisiTujuan,
        fotoBaruPath: baris.fotoBaruPath,
        hapusFoto: baris.hapusFoto,
      })),
    ],
    idDihapus: daftarDihapus.map((item) => item.id),
  });

  function tanganiAturRefNama(
    kunciLokal: string,
    elemen: HTMLInputElement | null,
  ) {
    if (elemen) {
      inputNamaRefs.current.set(kunciLokal, elemen);
    } else {
      inputNamaRefs.current.delete(kunciLokal);
    }
  }

  function tanganiUbahNamaBaris(kunciLokal: string, nilaiBaru: string) {
    perbaruiBaris(kunciLokal, (item) => ({
      ...item,
      nama: nilaiBaru,
      kunciEditNama: kunciAksiSaatIni,
    }));
  }

  function tanganiUbahKomisiBaris(
    kunciLokal: string,
    nilaiKomisi: NomorKomisi,
  ) {
    perbaruiBaris(kunciLokal, (item) => ({
      ...item,
      komisiTujuan: nilaiKomisi,
    }));
  }

  return (
    <form action={aksiSimpan} noValidate className="max-w-[920px] space-y-space-xl">
      <input type="hidden" name="muatan" value={muatanJson} />

      <p role="status" aria-live="polite" className="sr-only">
        {pengumumanStatus}
      </p>

      {status.errorUmum ? (
        <div
          role="alert"
          className="flex items-start gap-space-sm rounded-md border border-error/25 bg-error-container px-space-base py-space-md text-label text-error"
        >
          <IkonGalatKecil />
          <span>{status.errorUmum}</span>
        </div>
      ) : null}

      <section
        aria-labelledby="judul-ketua-komisi"
        className="rounded-xl bg-surface-tray/60 p-3 sm:p-4"
      >
        <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm px-1">
          <h2
            id="judul-ketua-komisi"
            className="font-heading text-title text-on-surface"
          >
            Ketua {labelKomisi}
          </h2>
        </div>

        {barisKetua ? (
          <KartuBarisKomisi
            key={barisKetua.kunciLokal}
            baris={barisKetua}
            peran="ketua_komisi"
            nomorKomisi={nomorKomisi}
            labelKomisi={labelKomisi}
            idDasar={idDasar}
            kunciAksiSaatIni={kunciAksiSaatIni}
            sedangMenyimpan={sedangMenyimpan}
            galatServerBaris={status.errorBaris?.[barisKetua.kunciLokal]}
            onAturRefNama={tanganiAturRefNama}
            onUbahNama={tanganiUbahNamaBaris}
            onUbahKomisi={tanganiUbahKomisiBaris}
            onPilihFoto={tanganiPilihFotoBaris}
            onHapusFoto={tanganiHapusFotoBaris}
            onTurunkanKetua={tanganiTurunkanKetua}
            onJadikanKetua={tanganiJadikanKetua}
            onHapus={tanganiHapusBaris}
          />
        ) : (
          <div className="flex flex-col items-start justify-between gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:flex-row sm:items-center sm:p-space-lg">
            <div>
              <p className="font-heading text-title-sm text-on-surface">
                Belum ada ketua komisi
              </p>
              <p className="mt-1 text-body text-on-surface-variant">
                Tambahkan ketua baru atau pilih &quot;Jadikan ketua&quot; dari
                daftar anggota di bawah.
              </p>
            </div>
            <button
              type="button"
              disabled={sedangMenyimpan}
              onClick={tanganiTambahKetua}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-5 text-label font-medium text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray disabled:cursor-not-allowed motion-reduce:transition-none"
            >
              <IkonTambah />
              <span>Tambah ketua</span>
            </button>
          </div>
        )}
      </section>

      <section
        aria-labelledby="judul-anggota-komisi"
        className="rounded-xl bg-surface-tray/60 p-3 sm:p-4"
      >
        <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm px-1">
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2
              id="judul-anggota-komisi"
              className="font-heading text-title text-on-surface"
            >
              Anggota {labelKomisi}
            </h2>
            <span className="inline-flex h-7 items-center rounded-pill bg-surface-card px-3 font-sans text-caption font-medium tabular-nums lining-nums text-on-surface-variant ring-1 ring-hairline">
              {barisAnggota.length} anggota
            </span>
          </div>

          <button
            type="button"
            disabled={sedangMenyimpan}
            onClick={tanganiTambahAnggota}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-4 text-label font-medium text-on-surface transition-colors duration-150 ease-clearday hover:bg-tint hover:text-primary disabled:cursor-not-allowed motion-reduce:transition-none"
          >
            <IkonTambah />
            <span>Tambah anggota</span>
          </button>
        </div>

        {barisAnggota.length === 0 ? (
          <div className="rounded-lg border border-hairline bg-surface-card px-space-base py-space-lg text-body text-on-surface-variant">
            Belum ada anggota komisi. Klik &quot;Tambah anggota&quot; untuk
            menambahkan baris baru.
          </div>
        ) : (
          <div className="space-y-space-md">
            {barisAnggota.map((baris) => (
              <KartuBarisKomisi
                key={baris.kunciLokal}
                baris={baris}
                peran="anggota_komisi"
                nomorKomisi={nomorKomisi}
                labelKomisi={labelKomisi}
                idDasar={idDasar}
                kunciAksiSaatIni={kunciAksiSaatIni}
                sedangMenyimpan={sedangMenyimpan}
                galatServerBaris={status.errorBaris?.[baris.kunciLokal]}
                onAturRefNama={tanganiAturRefNama}
                onUbahNama={tanganiUbahNamaBaris}
                onUbahKomisi={tanganiUbahKomisiBaris}
                onPilihFoto={tanganiPilihFotoBaris}
                onHapusFoto={tanganiHapusFotoBaris}
                onTurunkanKetua={tanganiTurunkanKetua}
                onJadikanKetua={tanganiJadikanKetua}
                onHapus={tanganiHapusBaris}
              />
            ))}
          </div>
        )}
      </section>

      {daftarDihapus.length > 0 ? (
        <section
          aria-labelledby="judul-dihapus-komisi"
          className="rounded-xl border border-error/25 bg-error-container p-space-base sm:p-space-lg"
        >
          <h2
            id="judul-dihapus-komisi"
            className="font-heading text-title-sm text-error"
          >
            Akan dihapus saat disimpan ({daftarDihapus.length})
          </h2>
          <ul role="list" className="mt-space-sm list-none space-y-2">
            {daftarDihapus.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-error/15 bg-surface-card px-3.5 py-2"
              >
                <span className="min-w-0 break-words text-body text-on-surface">
                  {item.nama}
                </span>
                <button
                  type="button"
                  disabled={sedangMenyimpan}
                  onClick={() => tanganiUrungkanHapus(item)}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label font-medium text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray disabled:cursor-not-allowed motion-reduce:transition-none"
                >
                  Urungkan
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <div className="flex flex-col gap-space-base rounded-lg border border-hairline bg-surface-card p-space-base sm:flex-row sm:items-center sm:justify-between sm:p-space-lg">
          <p className="text-caption text-on-surface-variant">
            {adaYangMengunggah
              ? "Mengunggah foto..."
              : "Foto JPG, PNG, atau WebP maksimal 2 MB. Semua perubahan diterapkan sekaligus saat disimpan."}
          </p>

          <div className="flex flex-col gap-space-sm sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={simpanNonaktif}
              aria-disabled={simpanNonaktif}
              className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed disabled:bg-surface-tray disabled:text-on-surface-variant disabled:shadow-none motion-reduce:transition-none sm:w-auto sm:min-w-[176px]"
            >
              {sedangMenyimpan ? "Menyimpan..." : "Simpan perubahan"}
            </button>

            <Link
              href="/admin/anggota"
              className="inline-flex h-12 w-full items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none sm:w-auto"
            >
              Batal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
