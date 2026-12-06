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
import type { StatusFormPengumuman } from "@/app/admin/(panel)/pengumuman/actions";
import { EditorIsi } from "@/components/admin/editor-isi";
import { GambarPengumuman } from "@/components/gambar-pengumuman";
import { BATAS_UKURAN_GAMBAR_BYTES } from "@/lib/gambar-unggah";
import { PANJANG_MAKS_JUDUL } from "@/lib/validasi/pengumuman";

export interface DataAwalFormPengumuman {
  judul: string;
  tanggal: string;
  isi: string;
  gambarUrl: string | null;
  slug?: string;
}

export interface FormPengumumanProps {
  mode: "baru" | "ubah";
  action: (
    state: StatusFormPengumuman,
    formData: FormData,
  ) => Promise<StatusFormPengumuman>;
  dataAwal: DataAwalFormPengumuman;
}

const STATUS_AWAL: StatusFormPengumuman = {};
const MIME_PRATINJAU_DIIZINKAN = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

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

export function FormPengumuman({
  mode,
  action,
  dataAwal,
}: FormPengumumanProps) {
  const [status, aksiSimpan, sedangMenyimpan] = useActionState(
    action,
    STATUS_AWAL,
  );

  const [judul, setJudul] = useState(dataAwal.judul);
  const [tanggal, setTanggal] = useState(dataAwal.tanggal);
  const [hapusGambar, setHapusGambar] = useState(false);
  const [pratinjau, setPratinjau] = useState<{
    url: string;
    nama: string;
    kunciAksi: number;
  } | null>(null);
  const [peringatanBerkasKlien, setPeringatanBerkasKlien] = useState<{
    pesan: string;
    kunciAksi: number;
  } | null>(null);

  const inputGambarRef = useRef<HTMLInputElement>(null);
  const kunciAksiSaatIni = status.kunciUlang ?? 0;

  const idJudul = useId();
  const idTanggal = useId();
  const idLabelIsi = useId();
  const idGambar = useId();
  const idHapusGambar = useId();
  const idBantuGambar = useId();
  const idErrorUmum = useId();
  const idErrorJudul = useId();
  const idErrorTanggal = useId();
  const idErrorIsi = useId();
  const idErrorGambar = useId();

  useEffect(() => {
    const urlAktif = pratinjau?.url;
    return () => {
      if (urlAktif) {
        URL.revokeObjectURL(urlAktif);
      }
    };
  }, [pratinjau?.url]);

  function tanganiPilihGambar(event: ChangeEvent<HTMLInputElement>) {
    const berkas = event.target.files?.[0];
    setPeringatanBerkasKlien(null);
    setPratinjau(null);

    if (!berkas) {
      return;
    }

    if (hapusGambar) {
      setHapusGambar(false);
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
          "Ukuran berkas melebihi 2 MB. Pilih gambar berukuran maksimal 2 MB.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    if (!MIME_PRATINJAU_DIIZINKAN.has(berkas.type)) {
      setPeringatanBerkasKlien({
        pesan:
          "Format gambar harus JPG, PNG, atau WebP (diperiksa ulang di server).",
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
      status.errorField?.judul ||
      status.errorField?.tanggal ||
      status.errorField?.isi ||
      status.errorField?.gambar,
  );

  const pratinjauAktif =
    pratinjau && pratinjau.kunciAksi === kunciAksiSaatIni ? pratinjau : null;
  const peringatanKlienAktif =
    peringatanBerkasKlien && peringatanBerkasKlien.kunciAksi === kunciAksiSaatIni
      ? peringatanBerkasKlien.pesan
      : null;

  const errorGambarTampil = status.errorField?.gambar ?? peringatanKlienAktif;

  const deskripsiGambar = [
    idBantuGambar,
    errorGambarTampil ? idErrorGambar : null,
  ]
    .filter(Boolean)
    .join(" ");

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

          {mode === "ubah" && dataAwal.slug ? (
            <div className="rounded-md border border-hairline bg-surface px-space-base py-space-md">
              <p className="text-label text-on-surface">Slug alamat publik</p>
              <p className="mt-space-xs min-w-0">
                <code className="inline-block max-w-full break-words [overflow-wrap:anywhere] rounded-xs bg-surface-tray px-2 py-0.5 font-mono text-caption text-on-surface">
                  /pengumuman/{dataAwal.slug}
                </code>
              </p>
              <p className="mt-space-xs text-caption text-on-surface-variant">
                Slug dibuat otomatis saat pengumuman dibuat dan tidak berubah
                saat diperbarui.
              </p>
            </div>
          ) : null}

          <div className="min-w-0">
            <label
              htmlFor={idJudul}
              className="mb-space-sm block text-label text-on-surface"
            >
              Judul
            </label>
            <input
              id={idJudul}
              name="judul"
              type="text"
              maxLength={PANJANG_MAKS_JUDUL}
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              aria-invalid={Boolean(status.errorField?.judul) || undefined}
              aria-describedby={
                status.errorField?.judul ? idErrorJudul : undefined
              }
              placeholder="Masukkan judul pengumuman"
              className={`h-12 w-full rounded-md border bg-surface-card px-4 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                status.errorField?.judul
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />
            {status.errorField?.judul ? (
              <p
                id={idErrorJudul}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{status.errorField.judul}</span>
              </p>
            ) : null}
          </div>

          <div className="min-w-0 sm:max-w-[240px]">
            <label
              htmlFor={idTanggal}
              className="mb-space-sm block text-label text-on-surface"
            >
              Tanggal
            </label>
            <input
              id={idTanggal}
              name="tanggal"
              type="date"
              value={tanggal}
              onChange={(event) => setTanggal(event.target.value)}
              aria-invalid={Boolean(status.errorField?.tanggal) || undefined}
              aria-describedby={
                status.errorField?.tanggal ? idErrorTanggal : undefined
              }
              className={`h-12 w-full rounded-md border bg-surface-card px-4 font-sans text-body tabular-nums lining-nums text-on-surface transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                status.errorField?.tanggal
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />
            {status.errorField?.tanggal ? (
              <p
                id={idErrorTanggal}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{status.errorField.tanggal}</span>
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            <span
              id={idLabelIsi}
              className="mb-space-sm block text-label text-on-surface"
            >
              Isi pengumuman
            </span>

            <EditorIsi
              nama="isi"
              nilaiAwal={dataAwal.isi}
              idLabel={idLabelIsi}
              deskripsiError={status.errorField?.isi ? idErrorIsi : undefined}
              adaError={Boolean(status.errorField?.isi)}
            />

            {status.errorField?.isi ? (
              <p
                id={idErrorIsi}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{status.errorField.isi}</span>
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            <label
              htmlFor={idGambar}
              className="mb-space-sm block text-label text-on-surface"
            >
              Gambar utama (opsional)
            </label>

            {mode === "ubah" && dataAwal.gambarUrl ? (
              <div className="mb-space-base rounded-md border border-hairline bg-surface p-space-base">
                <p className="mb-space-sm text-label text-on-surface">
                  Gambar saat ini
                </p>
                <div className="max-w-[360px]">
                  <GambarPengumuman
                    gambarUrl={dataAwal.gambarUrl}
                    judul={`Gambar saat ini untuk ${judul.trim() || dataAwal.judul}`}
                    ukuran="kartu"
                  />
                </div>

                <label
                  htmlFor={idHapusGambar}
                  className="mt-space-sm inline-flex min-h-11 items-center gap-2.5 text-body text-on-surface"
                >
                  <input
                    id={idHapusGambar}
                    name="hapus_gambar"
                    type="checkbox"
                    checked={hapusGambar}
                    onChange={(event) => {
                      setHapusGambar(event.target.checked);
                      if (event.target.checked && inputGambarRef.current) {
                        inputGambarRef.current.value = "";
                        setPeringatanBerkasKlien(null);
                        setPratinjau(null);
                      }
                    }}
                    className="h-[22px] w-[22px] shrink-0 rounded-xs border border-outline accent-primary"
                  />
                  <span>Hapus gambar saat ini</span>
                </label>

                <p className="text-caption text-on-surface-variant">
                  Memilih berkas gambar baru di bawah akan mengganti gambar saat
                  ini.
                </p>
              </div>
            ) : null}

            <input
              key={kunciAksiSaatIni}
              ref={inputGambarRef}
              id={idGambar}
              name="gambar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={tanganiPilihGambar}
              aria-invalid={Boolean(errorGambarTampil) || undefined}
              aria-describedby={deskripsiGambar}
              className={`block min-h-12 w-full rounded-md border bg-surface-card px-3 py-2 text-body text-on-surface file:mr-3 file:min-h-8 file:cursor-pointer file:rounded-pill file:border file:border-hairline-strong file:bg-surface-tray file:px-3.5 file:py-1 file:text-label file:text-on-surface hover:file:bg-tint hover:file:text-primary focus-visible:border-2 focus-visible:border-primary ${
                errorGambarTampil
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />

            <p
              id={idBantuGambar}
              className="mt-space-xs text-caption text-on-surface-variant"
            >
              JPG, PNG, atau WebP, maksimal 2 MB.
              {adaGalatApaPun
                ? " Jika sebelumnya kamu memilih berkas gambar, pilih ulang berkasnya sebelum menyimpan lagi."
                : ""}
            </p>

            {errorGambarTampil ? (
              <p
                id={idErrorGambar}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{errorGambarTampil}</span>
              </p>
            ) : null}

            {pratinjauAktif ? (
              <div className="mt-space-base max-w-[360px]">
                <p className="mb-space-xs text-caption text-on-surface-variant">
                  Pratinjau gambar dipilih: {pratinjauAktif.nama}
                </p>
                <div className="relative aspect-video w-full overflow-hidden rounded-md border border-hairline bg-surface-tray">
                  {/* Pratinjau berkas lokal memakai blob URL sehingga menggunakan tag img standar. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pratinjauAktif.url}
                    alt={`Pratinjau gambar untuk ${judul.trim() || "pengumuman"}`}
                    width={800}
                    height={450}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            ) : null}
          </div>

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
              href="/admin/pengumuman"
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
