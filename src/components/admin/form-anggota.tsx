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
import type { StatusFormAnggota } from "@/app/admin/(panel)/anggota/actions";
import { FotoAnggota } from "@/components/foto-anggota";
import { namaKomisi, URUTAN_NOMOR_KOMISI } from "@/content/komisi";
import { BATAS_UKURAN_GAMBAR_BYTES } from "@/lib/gambar-unggah";
import { labelJabatan } from "@/lib/label";
import type { JabatanAnggota } from "@/lib/tipe";
import {
  DAFTAR_JABATAN_ANGGOTA,
  PANJANG_MAKS_NAMA,
} from "@/lib/validasi/anggota";

export interface DataAwalFormAnggota {
  nama: string;
  jabatan: string;
  komisi: string;
  fotoUrl: string | null;
}

export interface FormAnggotaProps {
  mode: "baru" | "ubah";
  action: (
    state: StatusFormAnggota,
    formData: FormData,
  ) => Promise<StatusFormAnggota>;
  dataAwal: DataAwalFormAnggota;
}

const STATUS_AWAL: StatusFormAnggota = {};
const MIME_PRATINJAU_DIIZINKAN = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function adalahJabatanKomisi(nilai: string): boolean {
  return nilai === "ketua_komisi" || nilai === "anggota_komisi";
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
      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-on-surface-variant"
    >
      <path d="M5.5 7.75L10 12.25L14.5 7.75" />
    </svg>
  );
}

export function FormAnggota({ mode, action, dataAwal }: FormAnggotaProps) {
  const [status, aksiSimpan, sedangMenyimpan] = useActionState(
    action,
    STATUS_AWAL,
  );

  const [nama, setNama] = useState(dataAwal.nama);
  const [jabatan, setJabatan] = useState(dataAwal.jabatan);
  const [komisi, setKomisi] = useState(
    adalahJabatanKomisi(dataAwal.jabatan) ? dataAwal.komisi : "",
  );
  const [pengumumanKomisi, setPengumumanKomisi] = useState("");
  const [hapusFoto, setHapusFoto] = useState(false);
  const [pratinjau, setPratinjau] = useState<{
    url: string;
    nama: string;
    kunciAksi: number;
  } | null>(null);
  const [peringatanBerkasKlien, setPeringatanBerkasKlien] = useState<{
    pesan: string;
    kunciAksi: number;
  } | null>(null);

  const inputFotoRef = useRef<HTMLInputElement>(null);
  const kunciAksiSaatIni = status.kunciUlang ?? 0;
  const perluKomisi = adalahJabatanKomisi(jabatan);

  const idNama = useId();
  const idJabatan = useId();
  const idKomisi = useId();
  const idFoto = useId();
  const idHapusFoto = useId();
  const idBantuFoto = useId();
  const idErrorUmum = useId();
  const idErrorNama = useId();
  const idErrorJabatan = useId();
  const idErrorKomisi = useId();
  const idErrorFoto = useId();

  useEffect(() => {
    const urlAktif = pratinjau?.url;
    return () => {
      if (urlAktif) {
        URL.revokeObjectURL(urlAktif);
      }
    };
  }, [pratinjau?.url]);

  function tanganiUbahJabatan(event: ChangeEvent<HTMLSelectElement>) {
    const nilaiBaru = event.target.value;
    const sebelumnyaPerlu = adalahJabatanKomisi(jabatan);
    const sekarangPerlu = adalahJabatanKomisi(nilaiBaru);

    setJabatan(nilaiBaru);

    if (!sekarangPerlu) {
      setKomisi("");
    }

    if (sekarangPerlu && !sebelumnyaPerlu) {
      setPengumumanKomisi("Bidang Komisi ditampilkan dan wajib dipilih.");
    } else if (!sekarangPerlu && sebelumnyaPerlu) {
      setPengumumanKomisi("Bidang Komisi disembunyikan dan dikosongkan.");
    }
  }

  function tanganiPilihFoto(event: ChangeEvent<HTMLInputElement>) {
    const berkas = event.target.files?.[0];
    setPeringatanBerkasKlien(null);
    setPratinjau(null);

    if (!berkas) {
      return;
    }

    if (hapusFoto) {
      setHapusFoto(false);
    }

    if (berkas.size === 0) {
      setPeringatanBerkasKlien({
        pesan: "Berkas yang dipilih kosong. Pilih berkas gambar lain.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    if (berkas.size > BATAS_UKURAN_GAMBAR_BYTES) {
      setPeringatanBerkasKlien({
        pesan:
          "Ukuran berkas melebihi 2 MB. Pilih foto berukuran maksimal 2 MB.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    if (!MIME_PRATINJAU_DIIZINKAN.has(berkas.type)) {
      setPeringatanBerkasKlien({
        pesan:
          "Format foto harus JPG, PNG, atau WebP (diperiksa ulang di server).",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    setPratinjau({
      url: URL.createObjectURL(berkas),
      nama: berkas.name,
      kunciAksi: kunciAksiSaatIni,
    });
  }

  const adaGalatApaPun = Boolean(
    status.errorUmum ||
      status.errorField?.nama ||
      status.errorField?.jabatan ||
      status.errorField?.komisi ||
      status.errorField?.foto,
  );

  const pratinjauAktif =
    pratinjau && pratinjau.kunciAksi === kunciAksiSaatIni ? pratinjau : null;
  const peringatanKlienAktif =
    peringatanBerkasKlien && peringatanBerkasKlien.kunciAksi === kunciAksiSaatIni
      ? peringatanBerkasKlien.pesan
      : null;

  const errorFotoTampil = status.errorField?.foto ?? peringatanKlienAktif;
  const deskripsiFoto = [idBantuFoto, errorFotoTampil ? idErrorFoto : null]
    .filter(Boolean)
    .join(" ");

  const labelJabatanPratinjau = DAFTAR_JABATAN_ANGGOTA.includes(
    jabatan as JabatanAnggota,
  )
    ? labelJabatan(jabatan as JabatanAnggota, null)
    : "Anggota";

  return (
    <div className="max-w-[780px]">
      <div className="rounded-xl bg-surface-tray p-1.5 sm:p-2">
        <form
          action={aksiSimpan}
          noValidate
          className="flex flex-col gap-space-lg rounded-lg border border-hairline bg-surface-card p-space-base sm:p-space-xl"
        >
          {status.errorUmum ? (
            <div
              id={idErrorUmum}
              role="alert"
              className="flex items-start gap-space-sm rounded-md border border-error/25 bg-error-container px-space-base py-space-md text-label text-error"
            >
              <IkonGalatKecil />
              <span>{status.errorUmum}</span>
            </div>
          ) : null}

          <div className="min-w-0">
            <label
              htmlFor={idNama}
              className="mb-space-sm block text-label text-on-surface"
            >
              Nama
            </label>
            <input
              id={idNama}
              name="nama"
              type="text"
              maxLength={PANJANG_MAKS_NAMA}
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              aria-invalid={Boolean(status.errorField?.nama) || undefined}
              aria-describedby={
                status.errorField?.nama ? idErrorNama : undefined
              }
              placeholder="Masukkan nama lengkap anggota"
              className={`h-12 w-full rounded-md border bg-surface-card px-4 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                status.errorField?.nama
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />
            {status.errorField?.nama ? (
              <p
                id={idErrorNama}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{status.errorField.nama}</span>
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor={idJabatan}
                className="mb-space-sm block text-label text-on-surface"
              >
                Jabatan
              </label>
              <div className="relative">
                <select
                  id={idJabatan}
                  name="jabatan"
                  value={jabatan}
                  onChange={tanganiUbahJabatan}
                  aria-invalid={
                    Boolean(status.errorField?.jabatan) || undefined
                  }
                  aria-describedby={
                    status.errorField?.jabatan ? idErrorJabatan : undefined
                  }
                  className={`clearday-select h-12 w-full rounded-md border bg-surface-card py-0 pr-10 pl-4 text-body leading-normal text-on-surface transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    status.errorField?.jabatan
                      ? "border-2 border-error"
                      : "border-outline hover:border-on-surface"
                  }`}
                >
                  <option value="">Pilih jabatan</option>
                  {DAFTAR_JABATAN_ANGGOTA.map((opsi) => (
                    <option key={opsi} value={opsi}>
                      {labelJabatan(opsi, null)}
                    </option>
                  ))}
                </select>
                <IkonPanahSelect />
              </div>
              {status.errorField?.jabatan ? (
                <p
                  id={idErrorJabatan}
                  role="alert"
                  className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{status.errorField.jabatan}</span>
                </p>
              ) : null}
            </div>

            {perluKomisi ? (
              <div className="min-w-0">
                <label
                  htmlFor={idKomisi}
                  className="mb-space-sm block text-label text-on-surface"
                >
                  Komisi
                </label>
                <div className="relative">
                  <select
                    id={idKomisi}
                    name="komisi"
                    value={komisi}
                    onChange={(event) => setKomisi(event.target.value)}
                    required
                    aria-invalid={
                      Boolean(status.errorField?.komisi) || undefined
                    }
                    aria-describedby={
                      status.errorField?.komisi ? idErrorKomisi : undefined
                    }
                    className={`clearday-select h-12 w-full rounded-md border bg-surface-card py-0 pr-10 pl-4 text-body leading-normal text-on-surface transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                      status.errorField?.komisi
                        ? "border-2 border-error"
                        : "border-outline hover:border-on-surface"
                    }`}
                  >
                    <option value="">Pilih komisi</option>
                    {URUTAN_NOMOR_KOMISI.map((nomor) => (
                      <option key={nomor} value={String(nomor)}>
                        {namaKomisi(nomor)}
                      </option>
                    ))}
                  </select>
                  <IkonPanahSelect />
                </div>
                {status.errorField?.komisi ? (
                  <p
                    id={idErrorKomisi}
                    role="alert"
                    className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                  >
                    <IkonGalatKecil />
                    <span>{status.errorField.komisi}</span>
                  </p>
                ) : null}
              </div>
            ) : status.errorField?.komisi ? (
              <div className="min-w-0 self-end">
                <p
                  id={idErrorKomisi}
                  role="alert"
                  className="flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{status.errorField.komisi}</span>
                </p>
              </div>
            ) : null}
          </div>

          <p role="status" aria-live="polite" className="sr-only">
            {pengumumanKomisi}
          </p>

          <div className="min-w-0">
            <label
              htmlFor={idFoto}
              className="mb-space-sm block text-label text-on-surface"
            >
              Foto (opsional)
            </label>

            {mode === "ubah" && dataAwal.fotoUrl ? (
              <div className="mb-space-base rounded-md border border-hairline bg-surface p-space-base">
                <p className="mb-space-sm text-label text-on-surface">
                  Foto saat ini
                </p>
                <div className="max-w-[160px]">
                  <FotoAnggota
                    fotoUrl={dataAwal.fotoUrl}
                    nama={nama.trim() || dataAwal.nama}
                    jabatan={labelJabatanPratinjau}
                    ukuran="standar"
                  />
                </div>

                <label
                  htmlFor={idHapusFoto}
                  className="mt-space-sm inline-flex min-h-11 items-center gap-2.5 text-body text-on-surface"
                >
                  <input
                    id={idHapusFoto}
                    name="hapus_foto"
                    type="checkbox"
                    checked={hapusFoto}
                    onChange={(event) => {
                      setHapusFoto(event.target.checked);
                      if (event.target.checked && inputFotoRef.current) {
                        inputFotoRef.current.value = "";
                        setPeringatanBerkasKlien(null);
                        setPratinjau(null);
                      }
                    }}
                    className="h-[22px] w-[22px] shrink-0 rounded-xs border border-outline accent-primary"
                  />
                  <span>Hapus foto saat ini</span>
                </label>

                <p className="text-caption text-on-surface-variant">
                  Memilih berkas foto baru di bawah akan mengganti foto saat
                  ini.
                </p>
              </div>
            ) : null}

            <input
              key={kunciAksiSaatIni}
              ref={inputFotoRef}
              id={idFoto}
              name="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={tanganiPilihFoto}
              aria-invalid={Boolean(errorFotoTampil) || undefined}
              aria-describedby={deskripsiFoto}
              className={`block min-h-12 w-full rounded-md border bg-surface-card px-3 py-2 text-body text-on-surface file:mr-3 file:min-h-8 file:cursor-pointer file:rounded-pill file:border file:border-hairline-strong file:bg-surface-tray file:px-3.5 file:py-1 file:text-label file:text-on-surface hover:file:bg-tint hover:file:text-primary focus-visible:border-2 focus-visible:border-primary ${
                errorFotoTampil
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />

            <p
              id={idBantuFoto}
              className="mt-space-xs text-caption text-on-surface-variant"
            >
              JPG, PNG, atau WebP, maksimal 2 MB. Foto potret (rasio 4:5) dengan
              wajah di bagian atas paling pas.
              {adaGalatApaPun
                ? " Jika sebelumnya kamu memilih berkas foto, pilih ulang berkasnya sebelum menyimpan lagi."
                : ""}
            </p>

            {errorFotoTampil ? (
              <p
                id={idErrorFoto}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{errorFotoTampil}</span>
              </p>
            ) : null}

            {pratinjauAktif ? (
              <div className="mt-space-base max-w-[160px]">
                <p className="mb-space-xs break-words [overflow-wrap:anywhere] text-caption text-on-surface-variant">
                  Pratinjau foto dipilih: {pratinjauAktif.nama}
                </p>
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-hairline bg-surface-tray">
                  {/* Pratinjau berkas lokal memakai blob URL sehingga menggunakan tag img standar. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pratinjauAktif.url}
                    alt={`Pratinjau foto untuk ${nama.trim() || "anggota"}`}
                    width={320}
                    height={400}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <p className="rounded-md border border-hairline bg-surface px-space-base py-space-md text-caption text-on-surface-variant">
            Urutan anggota komisi diatur lewat tombol Naik dan Turun di halaman
            daftar.
          </p>

          <div className="flex flex-col gap-space-sm border-t border-hairline pt-space-lg sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={sedangMenyimpan}
              aria-disabled={sedangMenyimpan}
              className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed disabled:bg-surface-tray disabled:text-on-surface-variant disabled:shadow-none motion-reduce:transition-none sm:w-auto sm:min-w-[140px]"
            >
              {sedangMenyimpan ? "Menyimpan..." : "Simpan"}
            </button>

            <Link
              href="/admin/anggota"
              className="inline-flex h-12 w-full items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-6 text-button text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface motion-reduce:transition-none sm:w-auto"
            >
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
