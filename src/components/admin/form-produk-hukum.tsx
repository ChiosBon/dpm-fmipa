"use client";

import Link from "next/link";
import {
  useActionState,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import type {
  HasilIzinUnggahPdf,
  StatusFormProdukHukum,
} from "@/app/admin/(panel)/produk-hukum/actions";
import {
  adalahPdf,
  BATAS_UKURAN_PDF_BYTES,
  BUCKET_DOKUMEN_HUKUM,
  formatUkuranBerkas,
} from "@/lib/dokumen-unggah";
import { DAFTAR_JENIS_PRODUK_HUKUM } from "@/lib/label";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/browser";
import {
  PANJANG_MAKS_JUDUL_PRODUK,
  PANJANG_MAKS_NOMOR_PRODUK,
  TAHUN_MAKS_PRODUK,
  TAHUN_MIN_PRODUK,
} from "@/lib/validasi/produk-hukum";

export type HasilUnggahLangsung =
  | { ok: true }
  | { ok: false; pesan: string };

export type FungsiUnggahPdfKeSignedUrl = (
  path: string,
  token: string,
  berkas: File,
) => Promise<HasilUnggahLangsung>;

export interface DataAwalFormProdukHukum {
  judul: string;
  nomor: string;
  jenis: string;
  tahun: string;
  fileUrlSaatIni: string | null;
}

export interface FormProdukHukumProps {
  mode: "baru" | "ubah";
  action: (
    state: StatusFormProdukHukum,
    formData: FormData,
  ) => Promise<StatusFormProdukHukum>;
  mintaIzinUnggah: () => Promise<HasilIzinUnggahPdf>;
  unggahKeSignedUrl?: FungsiUnggahPdfKeSignedUrl;
  dataAwal: DataAwalFormProdukHukum;
}

interface InfoBerkasTerunggah {
  path: string;
  namaAsli: string;
  ukuranBytes: number;
  kunciAksi: number;
}

const STATUS_AWAL: StatusFormProdukHukum = {};

function petakanGalatUnggahStorage(pesanMentah: string): string {
  const rendah = pesanMentah.toLowerCase();
  if (
    rendah.includes("maximum allowed size") ||
    rendah.includes("payload too large") ||
    rendah.includes("413")
  ) {
    return "Ukuran berkas melebihi batas 10 MB. Pilih berkas PDF yang lebih kecil.";
  }
  if (rendah.includes("mime") || rendah.includes("content type")) {
    return "Format berkas ditolak penyimpanan. Pastikan berkas berformat PDF.";
  }
  if (
    rendah.includes("expired") ||
    rendah.includes("jwt") ||
    rendah.includes("signature") ||
    rendah.includes("token")
  ) {
    return "Izin unggah sudah kedaluwarsa. Pilih ulang berkas PDF untuk mencoba lagi.";
  }
  return "Gagal mengunggah berkas PDF ke penyimpanan. Periksa koneksi lalu coba lagi.";
}

async function unggahPdfLangsungKeStorage(
  path: string,
  token: string,
  berkas: File,
): Promise<HasilUnggahLangsung> {
  try {
    const supabase = buatKlienSupabaseBrowser();
    // Pastikan tipe MIME multipart selalu application/pdf meski sistem operasi mengirim string kosong.
    const berkasPdf =
      berkas.type === "application/pdf"
        ? berkas
        : new File([berkas], path, { type: "application/pdf" });

    const { error } = await supabase.storage
      .from(BUCKET_DOKUMEN_HUKUM)
      .uploadToSignedUrl(path, token, berkasPdf, {
        contentType: "application/pdf",
      });

    if (error) {
      return { ok: false, pesan: petakanGalatUnggahStorage(error.message) };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      pesan:
        "Gagal mengunggah berkas PDF ke penyimpanan. Periksa koneksi lalu coba lagi.",
    };
  }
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

function IkonTabBaru() {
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
      <path d="M6 3.5H12.5V10M12.25 3.75L4 12" />
    </svg>
  );
}

export function FormProdukHukum({
  mode,
  action,
  mintaIzinUnggah,
  unggahKeSignedUrl = unggahPdfLangsungKeStorage,
  dataAwal,
}: FormProdukHukumProps) {
  const [status, aksiSimpan, sedangMenyimpan] = useActionState(
    action,
    STATUS_AWAL,
  );

  const [judul, setJudul] = useState(dataAwal.judul);
  const [nomor, setNomor] = useState(dataAwal.nomor);
  const [jenis, setJenis] = useState(dataAwal.jenis);
  const [tahun, setTahun] = useState(dataAwal.tahun);

  const [sedangMengunggah, setSedangMengunggah] = useState(false);
  const [berkasTerunggah, setBerkasTerunggah] =
    useState<InfoBerkasTerunggah | null>(null);
  const [pesanStatusUnggah, setPesanStatusUnggah] = useState("");
  const [galatBerkasKlien, setGalatBerkasKlien] = useState<{
    pesan: string;
    kunciAksi: number;
  } | null>(null);

  const inputBerkasRef = useRef<HTMLInputElement>(null);
  const urutanUnggahRef = useRef(0);
  const kunciAksiSaatIni = status.kunciUlang ?? 0;

  const idJudul = useId();
  const idNomor = useId();
  const idJenis = useId();
  const idTahun = useId();
  const idBerkas = useId();
  const idBantuBerkas = useId();
  const idErrorUmum = useId();
  const idErrorJudul = useId();
  const idErrorNomor = useId();
  const idErrorJenis = useId();
  const idErrorTahun = useId();
  const idErrorBerkas = useId();

  // Jika server membersihkan berkas baru yang bermasalah pada aksi terakhir, kosongkan status berkas terunggah.
  const berkasAktif =
    berkasTerunggah &&
    !(
      status.hapusBerkasTersimpan &&
      berkasTerunggah.kunciAksi < kunciAksiSaatIni
    )
      ? berkasTerunggah
      : null;

  const galatKlienAktif =
    galatBerkasKlien && galatBerkasKlien.kunciAksi === kunciAksiSaatIni
      ? galatBerkasKlien.pesan
      : null;

  const galatServerBerkas =
    status.errorField?.berkas &&
    (!berkasAktif || berkasAktif.kunciAksi < kunciAksiSaatIni)
      ? status.errorField.berkas
      : null;

  const errorBerkasTampil = galatKlienAktif ?? galatServerBerkas;
  const deskripsiBerkas = [
    idBantuBerkas,
    errorBerkasTampil ? idErrorBerkas : null,
  ]
    .filter(Boolean)
    .join(" ");

  function resetInputBerkasDom() {
    if (inputBerkasRef.current) {
      inputBerkasRef.current.value = "";
    }
  }

  function tanganiGantiBerkas() {
    urutanUnggahRef.current += 1;
    setSedangMengunggah(false);
    setBerkasTerunggah(null);
    setGalatBerkasKlien(null);
    setPesanStatusUnggah(
      "Pilihan berkas dibersihkan. Pilih berkas PDF baru jika ingin mengunggah.",
    );
    resetInputBerkasDom();
    inputBerkasRef.current?.focus();
  }

  async function tanganiPilihBerkas(event: ChangeEvent<HTMLInputElement>) {
    const berkas = event.target.files?.[0];
    setGalatBerkasKlien(null);

    if (!berkas) {
      return;
    }

    const tiketUnggah = urutanUnggahRef.current + 1;
    urutanUnggahRef.current = tiketUnggah;

    if (berkas.size === 0) {
      resetInputBerkasDom();
      setPesanStatusUnggah("");
      setGalatBerkasKlien({
        pesan: "Berkas yang dipilih kosong. Pilih berkas PDF yang sah.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    if (berkas.size > BATAS_UKURAN_PDF_BYTES) {
      resetInputBerkasDom();
      setPesanStatusUnggah("");
      setGalatBerkasKlien({
        pesan:
          "Ukuran berkas melebihi 10 MB. Pilih berkas PDF berukuran maksimal 10 MB.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    const namaRendah = berkas.name.toLowerCase();
    const cocokJenis =
      berkas.type === "application/pdf" ||
      (!berkas.type && namaRendah.endsWith(".pdf"));

    if (!cocokJenis) {
      resetInputBerkasDom();
      setPesanStatusUnggah("");
      setGalatBerkasKlien({
        pesan: "Format berkas harus PDF (.pdf).",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    let limaByte: Uint8Array;
    try {
      const potongan = await berkas.slice(0, 5).arrayBuffer();
      limaByte = new Uint8Array(potongan);
    } catch {
      if (urutanUnggahRef.current !== tiketUnggah) {
        return;
      }
      resetInputBerkasDom();
      setPesanStatusUnggah("");
      setGalatBerkasKlien({
        pesan: "Berkas tidak dapat dibaca. Pilih ulang berkas PDF.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    if (urutanUnggahRef.current !== tiketUnggah) {
      return;
    }

    if (!adalahPdf(limaByte)) {
      resetInputBerkasDom();
      setPesanStatusUnggah("");
      setGalatBerkasKlien({
        pesan: "Berkas bukan PDF yang sah. Pastikan isi berkas benar-benar PDF.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    setBerkasTerunggah(null);
    setSedangMengunggah(true);
    setPesanStatusUnggah("Mengunggah berkas...");

    let izin: HasilIzinUnggahPdf;
    try {
      izin = await mintaIzinUnggah();
    } catch {
      if (urutanUnggahRef.current !== tiketUnggah) {
        return;
      }
      setSedangMengunggah(false);
      setPesanStatusUnggah("");
      resetInputBerkasDom();
      setGalatBerkasKlien({
        pesan: "Tidak dapat menyiapkan unggahan. Coba lagi nanti.",
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    if (urutanUnggahRef.current !== tiketUnggah) {
      return;
    }

    if (izin.status !== "ok") {
      setSedangMengunggah(false);
      setPesanStatusUnggah("");
      resetInputBerkasDom();
      setGalatBerkasKlien({
        pesan: izin.pesan,
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    const hasilUnggah = await unggahKeSignedUrl(izin.path, izin.token, berkas);

    if (urutanUnggahRef.current !== tiketUnggah) {
      return;
    }

    setSedangMengunggah(false);

    if (!hasilUnggah.ok) {
      setPesanStatusUnggah("");
      resetInputBerkasDom();
      setGalatBerkasKlien({
        pesan: hasilUnggah.pesan,
        kunciAksi: kunciAksiSaatIni,
      });
      return;
    }

    setBerkasTerunggah({
      path: izin.path,
      namaAsli: berkas.name,
      ukuranBytes: berkas.size,
      kunciAksi: kunciAksiSaatIni,
    });
    setPesanStatusUnggah(
      `Berkas terunggah: ${berkas.name} (${formatUkuranBerkas(berkas.size)})`,
    );
  }

  const simpanNonaktif = sedangMengunggah || sedangMenyimpan;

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
              htmlFor={idJudul}
              className="mb-space-sm block text-label text-on-surface"
            >
              Judul
            </label>
            <input
              id={idJudul}
              name="judul"
              type="text"
              maxLength={PANJANG_MAKS_JUDUL_PRODUK}
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              aria-invalid={Boolean(status.errorField?.judul) || undefined}
              aria-describedby={
                status.errorField?.judul ? idErrorJudul : undefined
              }
              placeholder="Masukkan judul peraturan, ketetapan, atau keputusan"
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

          <div className="min-w-0">
            <label
              htmlFor={idNomor}
              className="mb-space-sm block text-label text-on-surface"
            >
              Nomor
            </label>
            <input
              id={idNomor}
              name="nomor"
              type="text"
              maxLength={PANJANG_MAKS_NOMOR_PRODUK}
              value={nomor}
              onChange={(event) => setNomor(event.target.value)}
              aria-invalid={Boolean(status.errorField?.nomor) || undefined}
              aria-describedby={
                status.errorField?.nomor ? idErrorNomor : undefined
              }
              placeholder="Contoh: 01/PER/DPM-FMIPA/2026"
              className={`h-12 w-full rounded-md border bg-surface-card px-4 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                status.errorField?.nomor
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />
            {status.errorField?.nomor ? (
              <p
                id={idErrorNomor}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{status.errorField.nomor}</span>
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor={idJenis}
                className="mb-space-sm block text-label text-on-surface"
              >
                Jenis
              </label>
              <div className="relative">
                <select
                  id={idJenis}
                  name="jenis"
                  value={jenis}
                  onChange={(event) => setJenis(event.target.value)}
                  aria-invalid={Boolean(status.errorField?.jenis) || undefined}
                  aria-describedby={
                    status.errorField?.jenis ? idErrorJenis : undefined
                  }
                  className={`clearday-select h-12 w-full rounded-md border bg-surface-card py-0 pr-10 pl-4 text-body leading-normal text-on-surface transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    status.errorField?.jenis
                      ? "border-2 border-error"
                      : "border-outline hover:border-on-surface"
                  }`}
                >
                  <option value="">Pilih jenis</option>
                  {DAFTAR_JENIS_PRODUK_HUKUM.map((opsi) => (
                    <option key={opsi.nilai} value={opsi.nilai}>
                      {opsi.label}
                    </option>
                  ))}
                </select>
                <IkonPanahSelect />
              </div>
              {status.errorField?.jenis ? (
                <p
                  id={idErrorJenis}
                  role="alert"
                  className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{status.errorField.jenis}</span>
                </p>
              ) : null}
            </div>

            <div className="min-w-0">
              <label
                htmlFor={idTahun}
                className="mb-space-sm block text-label text-on-surface"
              >
                Tahun
              </label>
              <input
                id={idTahun}
                name="tahun"
                type="number"
                inputMode="numeric"
                min={TAHUN_MIN_PRODUK}
                max={TAHUN_MAKS_PRODUK}
                step={1}
                value={tahun}
                onChange={(event) => setTahun(event.target.value)}
                aria-invalid={Boolean(status.errorField?.tahun) || undefined}
                aria-describedby={
                  status.errorField?.tahun ? idErrorTahun : undefined
                }
                placeholder="2026"
                className={`h-12 w-full rounded-md border bg-surface-card px-4 font-sans text-body tabular-nums lining-nums text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                  status.errorField?.tahun
                    ? "border-2 border-error"
                    : "border-outline hover:border-on-surface"
                }`}
              />
              {status.errorField?.tahun ? (
                <p
                  id={idErrorTahun}
                  role="alert"
                  className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{status.errorField.tahun}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor={idBerkas}
              className="mb-space-sm block text-label text-on-surface"
            >
              {mode === "ubah" ? "Berkas PDF (opsional)" : "Berkas PDF"}
            </label>

            {mode === "ubah" ? (
              <div className="mb-space-base rounded-md border border-hairline bg-surface p-space-base">
                <p className="text-label text-on-surface">Berkas saat ini</p>
                {dataAwal.fileUrlSaatIni ? (
                  <div className="mt-space-sm">
                    <a
                      href={dataAwal.fileUrlSaatIni}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-primary transition-colors duration-150 ease-clearday hover:bg-tint/50 hover:text-primary-hover active:border-primary motion-reduce:transition-none"
                    >
                      <span>Lihat PDF saat ini</span>
                      <span className="sr-only"> (buka di tab baru)</span>
                      <IkonTabBaru />
                    </a>
                  </div>
                ) : (
                  <p className="mt-space-xs text-caption text-on-surface-variant">
                    Berkas PDF saat ini tidak tersedia.
                  </p>
                )}
                <p className="mt-space-sm text-caption text-on-surface-variant">
                  Pilih berkas baru hanya bila ingin menggantinya.
                </p>
              </div>
            ) : null}

            {/* Input file sengaja tanpa atribut name agar isi biner PDF tidak pernah dikirim lewat badan permintaan Server Action. */}
            <input
              ref={inputBerkasRef}
              id={idBerkas}
              type="file"
              accept="application/pdf,.pdf"
              disabled={sedangMengunggah || sedangMenyimpan}
              onChange={tanganiPilihBerkas}
              aria-invalid={Boolean(errorBerkasTampil) || undefined}
              aria-describedby={deskripsiBerkas}
              className={`block min-h-12 w-full rounded-md border bg-surface-card px-3 py-2 text-body text-on-surface file:mr-3 file:min-h-8 file:cursor-pointer file:rounded-pill file:border file:border-hairline-strong file:bg-surface-tray file:px-3.5 file:py-1 file:text-label file:text-on-surface hover:file:bg-tint hover:file:text-primary focus-visible:border-2 focus-visible:border-primary disabled:bg-surface-tray disabled:text-on-surface-variant ${
                errorBerkasTampil
                  ? "border-2 border-error"
                  : "border-outline hover:border-on-surface"
              }`}
            />

            <input
              type="hidden"
              name="berkasPath"
              value={berkasAktif?.path ?? ""}
            />

            <p
              id={idBantuBerkas}
              className="mt-space-xs text-caption text-on-surface-variant"
            >
              PDF, maksimal 10 MB.
            </p>

            <div role="status" aria-live="polite" className="mt-space-sm">
              {sedangMengunggah ? (
                <div className="rounded-md border border-primary/25 bg-tint px-space-base py-space-md text-label text-primary">
                  {pesanStatusUnggah || "Mengunggah berkas..."}
                </div>
              ) : berkasAktif ? (
                <div className="flex flex-col gap-space-sm rounded-md border border-success/25 bg-success-container px-space-base py-space-md sm:flex-row sm:items-center sm:justify-between">
                  <p className="min-w-0 break-words [overflow-wrap:anywhere] text-label text-success">
                    Berkas terunggah: {berkasAktif.namaAsli} (
                    {formatUkuranBerkas(berkasAktif.ukuranBytes)})
                  </p>
                  <button
                    type="button"
                    disabled={sedangMenyimpan}
                    onClick={tanganiGantiBerkas}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-pill border border-hairline-strong bg-surface-card px-4 text-label text-on-surface transition-colors duration-150 ease-clearday hover:bg-surface-tray active:border-on-surface disabled:bg-surface-tray disabled:text-on-surface-variant motion-reduce:transition-none"
                  >
                    Ganti berkas
                  </button>
                </div>
              ) : pesanStatusUnggah ? (
                <p className="text-caption text-on-surface-variant">
                  {pesanStatusUnggah}
                </p>
              ) : null}
            </div>

            {errorBerkasTampil ? (
              <p
                id={idErrorBerkas}
                role="alert"
                className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
              >
                <IkonGalatKecil />
                <span>{errorBerkasTampil}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-space-sm border-t border-hairline pt-space-lg sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={simpanNonaktif}
              aria-disabled={simpanNonaktif}
              className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed disabled:bg-surface-tray disabled:text-on-surface-variant disabled:shadow-none motion-reduce:transition-none sm:w-auto sm:min-w-[140px]"
            >
              {sedangMenyimpan ? "Menyimpan..." : "Simpan"}
            </button>

            <Link
              href="/admin/produk-hukum"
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
