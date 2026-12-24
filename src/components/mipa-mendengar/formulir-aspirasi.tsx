"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ACCEPT_BERKAS_BUKTI,
  BATAS_PANJANG,
  DAFTAR_ADA_BUKTI,
  DAFTAR_BERSEDIA_DIHUBUNGI,
  DAFTAR_JENIS_ORGANISASI,
  DAFTAR_KATEGORI_ASPIRASI,
  DAFTAR_PERNAH_DISAMPAIKAN,
  DAFTAR_TINGKAT_URGENSI,
  KATEGORI_LAINNYA,
  MAKS_UKURAN_BUKTI_BYTE,
  TIPE_MIME_BUKTI_DIIZINKAN,
  validasiDataAspirasi,
  type AdaBukti,
  type BersediaDihubungi,
  type JenisOrganisasi,
  type KategoriAspirasi,
  type PernahDisampaikan,
  type TingkatUrgensi,
} from "@/lib/aspirasi";

interface FormulirAspirasiProps {
  tautanCadanganGform?: string | null;
}

type NomorLangkah = 1 | 2 | 3;

interface StateForm {
  namaOrganisasi: string;
  jenisOrganisasi: JenisOrganisasi | "";
  namaPerwakilan: string;
  kategori: KategoriAspirasi | "";
  kategoriLainnya: string;
  isiAspirasi: string;
  latarBelakang: string;
  solusiHarapan: string;
  tingkatUrgensi: TingkatUrgensi | "";
  adaBukti: AdaBukti | "";
  tautanBukti: string;
  pernahDisampaikan: PernahDisampaikan | "";
  bersediaDihubungi: BersediaDihubungi | "";
  kontakPerwakilan: string;
  catatanTambahan: string;
}

interface InfoSukses {
  namaOrganisasi: string;
  kategoriAkhir: string;
  periode: string | null;
}

const STATE_AWAL: StateForm = {
  namaOrganisasi: "",
  jenisOrganisasi: "",
  namaPerwakilan: "",
  kategori: "",
  kategoriLainnya: "",
  isiAspirasi: "",
  latarBelakang: "",
  solusiHarapan: "",
  tingkatUrgensi: "",
  adaBukti: "",
  tautanBukti: "",
  pernahDisampaikan: "",
  bersediaDihubungi: "",
  kontakPerwakilan: "",
  catatanTambahan: "",
};

const DAFTAR_LANGKAH: readonly {
  nomor: NomorLangkah;
  labelPendek: string;
  judul: string;
  keterangan: string;
}[] = [
  {
    nomor: 1,
    labelPendek: "Identitas",
    judul: "Identitas Organisasi",
    keterangan: "Cantumkan HIMA atau UKM beserta nama perwakilan resmi.",
  },
  {
    nomor: 2,
    labelPendek: "Isi Aspirasi",
    judul: "Isi Aspirasi & Usulan",
    keterangan: "Uraikan pokok aspirasi, latar belakang, dan harapan Anda.",
  },
  {
    nomor: 3,
    labelPendek: "Bukti & Kirim",
    judul: "Bukti Pendukung & Tindak Lanjut",
    keterangan: "Tambahkan bukti bila ada lalu periksa ringkasan sebelum kirim.",
  },
];

const FIELD_LANGKAH_1 = [
  "namaOrganisasi",
  "jenisOrganisasi",
  "namaPerwakilan",
] as const;

const FIELD_LANGKAH_2 = [
  "kategori",
  "kategoriLainnya",
  "isiAspirasi",
  "latarBelakang",
  "solusiHarapan",
  "tingkatUrgensi",
] as const;

const KELAS_URGENSI: Record<
  TingkatUrgensi,
  { lencana: string; ringkasan: string }
> = {
  "Sangat mendesak": {
    lencana: "bg-error-container text-error",
    ringkasan: "Perlu ditangani segera",
  },
  Penting: {
    lencana: "bg-primary text-on-primary",
    ringkasan: "Prioritas pembahasan dekat",
  },
  "Cukup penting": {
    lencana: "bg-tint text-primary",
    ringkasan: "Perlu dikaji dan dijadwalkan",
  },
  "Tidak mendesak": {
    lencana: "bg-surface-tray text-on-surface-variant",
    ringkasan: "Masukan jangka menengah",
  },
};

function formatUkuranBerkas(byte: number): string {
  if (byte < 1024) {
    return `${byte} B`;
  }
  if (byte < 1024 * 1024) {
    return `${(byte / 1024).toFixed(0)} KB`;
  }
  return `${(byte / (1024 * 1024)).toFixed(2)} MB`;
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

function PesanGalatField({ id, pesan }: { id: string; pesan?: string }) {
  if (!pesan) {
    return null;
  }
  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-caption font-medium text-error"
    >
      <IkonGalatKecil />
      <span>{pesan}</span>
    </p>
  );
}

function IkonCentang() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.25 8.5 6.5 11.75 12.75 4.75" />
    </svg>
  );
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
    >
      <path d="M3.5 8h9M8.75 4.25 12.5 8l-3.75 3.75" />
    </svg>
  );
}

function saringGalatLangkah(
  semuaGalat: Record<string, string>,
  daftarKunci: readonly string[],
): Record<string, string> {
  const hasil: Record<string, string> = {};
  for (const kunci of daftarKunci) {
    if (semuaGalat[kunci]) {
      hasil[kunci] = semuaGalat[kunci];
    }
  }
  return hasil;
}

function cariLangkahGalatPertama(
  galat: Record<string, string>,
): NomorLangkah {
  if (FIELD_LANGKAH_1.some((k) => Boolean(galat[k]))) {
    return 1;
  }
  if (FIELD_LANGKAH_2.some((k) => Boolean(galat[k]))) {
    return 2;
  }
  return 3;
}

export function FormulirAspirasi({
  tautanCadanganGform,
}: FormulirAspirasiProps) {
  const [langkah, setLangkah] = useState<NomorLangkah>(1);
  const [form, setForm] = useState<StateForm>(STATE_AWAL);
  const [berkasBukti, setBerkasBukti] = useState<File | null>(null);
  const [situsWeb, setSitusWeb] = useState("");
  const [galatField, setGalatField] = useState<Record<string, string>>({});
  const [pesanUmum, setPesanUmum] = useState<string | null>(null);
  const [kodeUmum, setKodeUmum] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);
  const [sukses, setSukses] = useState<InfoSukses | null>(null);

  const wadahFormRef = useRef<HTMLDivElement>(null);
  const inputBerkasRef = useRef<HTMLInputElement>(null);
  const ringkasanGalatRef = useRef<HTMLDivElement>(null);
  const kartuSuksesRef = useRef<HTMLDivElement>(null);

  function inputValidasiSaatIni(): Record<string, string> {
    return {
      namaOrganisasi: form.namaOrganisasi,
      jenisOrganisasi: form.jenisOrganisasi,
      namaPerwakilan: form.namaPerwakilan,
      kategori: form.kategori,
      kategoriLainnya: form.kategoriLainnya,
      isiAspirasi: form.isiAspirasi,
      latarBelakang: form.latarBelakang,
      solusiHarapan: form.solusiHarapan,
      tingkatUrgensi: form.tingkatUrgensi,
      adaBukti: form.adaBukti,
      tautanBukti: form.tautanBukti,
      pernahDisampaikan: form.pernahDisampaikan,
      bersediaDihubungi: form.bersediaDihubungi,
      kontakPerwakilan: form.kontakPerwakilan,
      catatanTambahan: form.catatanTambahan,
    };
  }

  const hasilCekCepat = validasiDataAspirasi(inputValidasiSaatIni());
  const galatCepat = hasilCekCepat.valid ? {} : hasilCekCepat.galat;
  const langkah1Lengkap = FIELD_LANGKAH_1.every((k) => !galatCepat[k]);
  const langkah2Lengkap = FIELD_LANGKAH_2.every((k) => !galatCepat[k]);

  function gulirKeAtasForm() {
    requestAnimationFrame(() => {
      wadahFormRef.current?.scrollIntoView({
        block: "start",
        behavior: "smooth",
      });
    });
  }

  function fokuskanRingkasanGalat() {
    requestAnimationFrame(() => {
      ringkasanGalatRef.current?.focus();
      ringkasanGalatRef.current?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    });
  }

  function ubahField<K extends keyof StateForm>(kunci: K, nilai: StateForm[K]) {
    setForm((sebelumnya) => ({ ...sebelumnya, [kunci]: nilai }));
    setGalatField((sebelumnya) => {
      if (!sebelumnya[kunci]) {
        return sebelumnya;
      }
      const salinan = { ...sebelumnya };
      delete salinan[kunci];
      return salinan;
    });
    if (pesanUmum) {
      setPesanUmum(null);
      setKodeUmum(null);
    }
  }

  function periksaDanPindahLangkah(tujuan: NomorLangkah) {
    if (tujuan <= langkah) {
      setPesanUmum(null);
      setKodeUmum(null);
      setLangkah(tujuan);
      gulirKeAtasForm();
      return;
    }

    const hasil = validasiDataAspirasi(inputValidasiSaatIni());
    if (!hasil.valid) {
      const galat1 = saringGalatLangkah(hasil.galat, FIELD_LANGKAH_1);
      if (Object.keys(galat1).length > 0 && tujuan >= 2) {
        setGalatField(galat1);
        setLangkah(1);
        setPesanUmum(
          "Mohon lengkapi bagian Identitas Organisasi terlebih dahulu.",
        );
        fokuskanRingkasanGalat();
        return;
      }

      const galat2 = saringGalatLangkah(hasil.galat, FIELD_LANGKAH_2);
      if (Object.keys(galat2).length > 0 && tujuan === 3) {
        setGalatField(galat2);
        setLangkah(2);
        setPesanUmum("Mohon lengkapi seluruh kolom wajib pada Isi Aspirasi.");
        fokuskanRingkasanGalat();
        return;
      }
    }

    setGalatField({});
    setPesanUmum(null);
    setKodeUmum(null);
    setLangkah(tujuan);
    gulirKeAtasForm();
  }

  function tanganiPilihBerkas(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setBerkasBukti(null);
      return;
    }

    if (file.size > MAKS_UKURAN_BUKTI_BYTE) {
      setBerkasBukti(null);
      event.target.value = "";
      setGalatField((sebelumnya) => ({
        ...sebelumnya,
        berkasBukti:
          "Ukuran berkas melebihi 3 MB. Unggah ke Google Drive lalu tempel tautannya di bawah.",
      }));
      return;
    }

    if (!(TIPE_MIME_BUKTI_DIIZINKAN as readonly string[]).includes(file.type)) {
      setBerkasBukti(null);
      event.target.value = "";
      setGalatField((sebelumnya) => ({
        ...sebelumnya,
        berkasBukti:
          "Format berkas belum didukung. Pilih PDF, JPG, PNG, WebP, atau DOCX.",
      }));
      return;
    }

    setBerkasBukti(file);
    setGalatField((sebelumnya) => {
      const salinan = { ...sebelumnya };
      delete salinan.berkasBukti;
      return salinan;
    });
  }

  function hapusBerkas() {
    setBerkasBukti(null);
    if (inputBerkasRef.current) {
      inputBerkasRef.current.value = "";
    }
    setGalatField((sebelumnya) => {
      if (!sebelumnya.berkasBukti) {
        return sebelumnya;
      }
      const salinan = { ...sebelumnya };
      delete salinan.berkasBukti;
      return salinan;
    });
  }

  function resetFormulir() {
    setLangkah(1);
    setForm(STATE_AWAL);
    setBerkasBukti(null);
    setSitusWeb("");
    setGalatField({});
    setPesanUmum(null);
    setKodeUmum(null);
    setSukses(null);
    if (inputBerkasRef.current) {
      inputBerkasRef.current.value = "";
    }
  }

  async function tanganiSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sedangKirim) {
      return;
    }

    if (langkah < 3) {
      periksaDanPindahLangkah((langkah + 1) as NomorLangkah);
      return;
    }

    const hasil = validasiDataAspirasi(inputValidasiSaatIni());
    if (!hasil.valid) {
      const targetLangkah = cariLangkahGalatPertama(hasil.galat);
      setGalatField(hasil.galat);
      setLangkah(targetLangkah);
      setPesanUmum(
        "Mohon lengkapi seluruh kolom wajib bertanda bintang (*) sebelum mengirim aspirasi.",
      );
      setKodeUmum(null);
      fokuskanRingkasanGalat();
      return;
    }

    if (galatField.berkasBukti) {
      setPesanUmum("Periksa kembali berkas bukti yang dipilih.");
      fokuskanRingkasanGalat();
      return;
    }

    setSedangKirim(true);
    setPesanUmum(null);
    setKodeUmum(null);

    try {
      const formData = new FormData();
      formData.set("situsWeb", situsWeb);
      formData.set("namaOrganisasi", form.namaOrganisasi);
      formData.set("jenisOrganisasi", form.jenisOrganisasi);
      formData.set("namaPerwakilan", form.namaPerwakilan);
      formData.set("kategori", form.kategori);
      formData.set("kategoriLainnya", form.kategoriLainnya);
      formData.set("isiAspirasi", form.isiAspirasi);
      formData.set("latarBelakang", form.latarBelakang);
      formData.set("solusiHarapan", form.solusiHarapan);
      formData.set("tingkatUrgensi", form.tingkatUrgensi);
      formData.set("adaBukti", form.adaBukti);
      formData.set("tautanBukti", form.tautanBukti);
      formData.set("pernahDisampaikan", form.pernahDisampaikan);
      formData.set("bersediaDihubungi", form.bersediaDihubungi);
      formData.set("kontakPerwakilan", form.kontakPerwakilan);
      formData.set("catatanTambahan", form.catatanTambahan);

      if (form.adaBukti === "Ada" && berkasBukti) {
        formData.set("berkasBukti", berkasBukti);
      }

      const respons = await fetch("/api/aspirasi", {
        method: "POST",
        body: formData,
      });

      const dataJson = (await respons.json().catch(() => null)) as {
        ok?: boolean;
        kode?: string;
        periode?: string | null;
        pesan?: string;
        galat?: Record<string, string>;
      } | null;

      if (!respons.ok || !dataJson?.ok) {
        if (dataJson?.galat) {
          setGalatField(dataJson.galat);
          setLangkah(cariLangkahGalatPertama(dataJson.galat));
        }
        setKodeUmum(dataJson?.kode ?? null);
        setPesanUmum(
          dataJson?.pesan ||
            "Aspirasi belum dapat dikirim. Silakan coba beberapa saat lagi.",
        );
        fokuskanRingkasanGalat();
        return;
      }

      setSukses({
        namaOrganisasi: hasil.data.namaOrganisasi,
        kategoriAkhir: hasil.data.kategoriAkhir,
        periode: dataJson.periode ?? null,
      });
      setGalatField({});
      requestAnimationFrame(() => {
        kartuSuksesRef.current?.focus();
        kartuSuksesRef.current?.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      });
    } catch {
      setPesanUmum(
        "Koneksi jaringan terganggu saat mengirim aspirasi. Pastikan internet stabil lalu coba lagi.",
      );
      fokuskanRingkasanGalat();
    } finally {
      setSedangKirim(false);
    }
  }

  if (sukses) {
    return (
      <div className="rounded-xl bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md">
        <div
          ref={kartuSuksesRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[#b7e4c7] bg-surface-card p-7 text-center sm:p-11"
        >
          <span className="inline-flex items-center gap-2 rounded-pill bg-[#dff5e4] px-4 py-1.5 text-[13px] font-semibold text-[#176b39]">
            <IkonCentang />
            <span>Aspirasi Tercatat</span>
          </span>

          <h2 className="mt-4 font-heading text-headline text-on-surface">
            Terima kasih atas aspirasinya
          </h2>

          <p className="mx-auto mt-3 max-w-[52ch] text-body text-on-surface-variant">
            Aspirasi dari{" "}
            <strong className="font-semibold text-on-surface">
              {sukses.namaOrganisasi}
            </strong>{" "}
            telah tercatat rapi di lembar rekap bulanan DPM FMIPA untuk
            ditindaklanjuti sesuai tugas dan fungsi kelembagaan.
          </p>

          <dl className="mx-auto mt-6 grid max-w-[520px] grid-cols-1 gap-3 rounded-[18px] border border-[#dce8fb] bg-[#f4f8ff] p-4 text-left sm:grid-cols-2">
            <div>
              <dt className="text-[12px] font-medium text-on-surface-variant">
                Kategori Aspirasi
              </dt>
              <dd className="mt-0.5 text-[14.5px] font-semibold text-on-surface">
                {sukses.kategoriAkhir}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-on-surface-variant">
                Periode Rekap
              </dt>
              <dd className="mt-0.5 text-[14.5px] font-semibold tabular-nums lining-nums text-[#0e3a9c]">
                {sukses.periode || "Periode berjalan"}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={resetFormulir}
              className="inline-flex min-h-12 items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
            >
              Kirim Aspirasi Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  const infoLangkahAktif = DAFTAR_LANGKAH[langkah - 1];
  const kategoriRingkasan =
    form.kategori === KATEGORI_LAINNYA
      ? form.kategoriLainnya.trim()
        ? `Yang lain: ${form.kategoriLainnya.trim()}`
        : KATEGORI_LAINNYA
      : form.kategori || "-";

  return (
    <div
      ref={wadahFormRef}
      className="scroll-mt-28 rounded-xl bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md"
    >
      <form
        noValidate
        onSubmit={tanganiSubmit}
        className="rounded-lg border border-[#dce8fb] bg-surface-card p-5 sm:p-8 lg:p-9"
      >
        <div aria-hidden="true" className="hidden">
          <label htmlFor="situs-web-aspirasi">Jangan isi kolom ini</label>
          <input
            id="situs-web-aspirasi"
            name="situsWeb"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={situsWeb}
            onChange={(event) => setSitusWeb(event.target.value)}
          />
        </div>

        <div className="mb-7">
          <nav
            aria-label="Tahapan pengisian formulir"
            className="grid grid-cols-3 gap-2 sm:gap-3"
          >
            {DAFTAR_LANGKAH.map((item) => {
              const aktif = langkah === item.nomor;
              const selesai =
                (item.nomor === 1 && langkah1Lengkap && langkah > 1) ||
                (item.nomor === 2 && langkah2Lengkap && langkah > 2);

              return (
                <button
                  key={item.nomor}
                  type="button"
                  aria-current={aktif ? "step" : undefined}
                  onClick={() => periksaDanPindahLangkah(item.nomor)}
                  className={`flex min-h-12 flex-col items-start justify-center gap-1 rounded-[14px] border px-3 py-2 text-left transition-colors duration-150 ease-clearday motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-start sm:gap-2.5 sm:px-3.5 ${
                    aktif
                      ? "border-primary bg-[#eef5ff] text-[#0e3a9c]"
                      : selesai
                        ? "border-[#b7e4c7] bg-[#f4fbf6] text-[#176b39] hover:bg-[#eaf8ef]"
                        : "border-hairline bg-surface text-on-surface-variant hover:bg-surface-tray"
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums ${
                      aktif
                        ? "bg-primary text-on-primary"
                        : selesai
                          ? "bg-[#dff5e4] text-[#176b39]"
                          : "bg-surface-tray text-on-surface-variant"
                    }`}
                  >
                    {selesai ? <IkonCentang /> : item.nomor}
                  </span>
                  <span className="text-[12.5px] leading-tight font-semibold sm:text-[13.5px]">
                    {item.labelPendek}
                  </span>
                </button>
              );
            })}
          </nav>

          <div
            aria-hidden="true"
            className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-tray"
          >
            <div
              style={{ width: `${(langkah / 3) * 100}%` }}
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-clearday motion-reduce:transition-none"
            />
          </div>
        </div>

        <div className="mb-7 flex flex-col gap-2 border-b border-hairline pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-[23px] leading-[1.22] font-semibold tracking-[-0.02em] text-on-surface sm:text-[26px]">
              {infoLangkahAktif.judul}
            </h2>
            <p className="mt-1 text-[14.5px] text-on-surface-variant">
              {infoLangkahAktif.keterangan}
            </p>
          </div>
          <p className="shrink-0 text-[13px] font-medium text-on-surface-variant">
            <span className="font-semibold text-[#c5221f]">*</span> Wajib diisi
          </p>
        </div>

        {pesanUmum ? (
          <div
            ref={ringkasanGalatRef}
            tabIndex={-1}
            role="alert"
            className="mb-7 rounded-[16px] border border-error/25 bg-error-container px-5 py-4 text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error"
          >
            <div className="flex items-start gap-2">
              <IkonGalatKecil />
              <p className="text-[14.5px] font-semibold">{pesanUmum}</p>
            </div>
            {kodeUmum === "BELUM_DIKONFIGURASI" && tautanCadanganGform ? (
              <div className="mt-3">
                <a
                  href={tautanCadanganGform}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-pill bg-surface-card px-4 text-label font-semibold text-[#0e3a9c] ring-1 ring-[#c7d9f5] transition-colors duration-150 ease-clearday hover:bg-[#eef5ff] motion-reduce:transition-none"
                >
                  Buka lewat Google Form
                </a>
              </div>
            ) : null}
          </div>
        ) : null}

        {langkah === 1 ? (
          <div key="langkah-1" className="tab-panel-masuk space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nama-organisasi"
                  className="mb-2 block text-label font-semibold text-on-surface"
                >
                  Nama organisasi <span className="text-[#c5221f]">*</span>
                </label>
                <input
                  id="nama-organisasi"
                  name="namaOrganisasi"
                  type="text"
                  required
                  maxLength={BATAS_PANJANG.namaOrganisasi}
                  value={form.namaOrganisasi}
                  onChange={(event) =>
                    ubahField("namaOrganisasi", event.target.value)
                  }
                  placeholder="Contoh: HIMATIKA FMIPA UNTAN"
                  aria-invalid={Boolean(galatField.namaOrganisasi)}
                  aria-describedby={
                    galatField.namaOrganisasi
                      ? "galat-nama-organisasi"
                      : undefined
                  }
                  className={`h-12 w-full rounded-[14px] border bg-surface-card px-4 text-body text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    galatField.namaOrganisasi
                      ? "border-2 border-error"
                      : "border-[#b9cae3] hover:border-on-surface"
                  }`}
                />
                <PesanGalatField
                  id="galat-nama-organisasi"
                  pesan={galatField.namaOrganisasi}
                />
              </div>

              <div>
                <label
                  htmlFor="nama-perwakilan"
                  className="mb-2 block text-label font-semibold text-on-surface"
                >
                  Nama perwakilan organisasi{" "}
                  <span className="text-[#c5221f]">*</span>
                </label>
                <input
                  id="nama-perwakilan"
                  name="namaPerwakilan"
                  type="text"
                  required
                  maxLength={BATAS_PANJANG.namaPerwakilan}
                  value={form.namaPerwakilan}
                  onChange={(event) =>
                    ubahField("namaPerwakilan", event.target.value)
                  }
                  placeholder="Nama lengkap perwakilan"
                  aria-invalid={Boolean(galatField.namaPerwakilan)}
                  aria-describedby={
                    galatField.namaPerwakilan
                      ? "galat-nama-perwakilan"
                      : undefined
                  }
                  className={`h-12 w-full rounded-[14px] border bg-surface-card px-4 text-body text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    galatField.namaPerwakilan
                      ? "border-2 border-error"
                      : "border-[#b9cae3] hover:border-on-surface"
                  }`}
                />
                <PesanGalatField
                  id="galat-nama-perwakilan"
                  pesan={galatField.namaPerwakilan}
                />
              </div>
            </div>

            <fieldset
              aria-invalid={Boolean(galatField.jenisOrganisasi)}
              aria-describedby={
                galatField.jenisOrganisasi
                  ? "galat-jenis-organisasi"
                  : undefined
              }
            >
              <legend className="mb-2.5 text-label font-semibold text-on-surface">
                Jenis organisasi <span className="text-[#c5221f]">*</span>
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DAFTAR_JENIS_ORGANISASI.map((opsi) => {
                  const terpilih = form.jenisOrganisasi === opsi;
                  return (
                    <label
                      key={opsi}
                      className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-3 text-[15px] font-medium transition-colors duration-150 ease-clearday has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary motion-reduce:transition-none ${
                        terpilih
                          ? "border-primary bg-[#eef5ff] text-[#0e3a9c] ring-1 ring-primary"
                          : "border-[#c7d9f5] bg-surface-card text-on-surface hover:bg-surface-tray"
                      }`}
                    >
                      <input
                        type="radio"
                        name="jenisOrganisasi"
                        value={opsi}
                        checked={terpilih}
                        onChange={() => ubahField("jenisOrganisasi", opsi)}
                        className="h-4 w-4 shrink-0 accent-[#1257e3]"
                      />
                      <span>{opsi}</span>
                    </label>
                  );
                })}
              </div>
              <PesanGalatField
                id="galat-jenis-organisasi"
                pesan={galatField.jenisOrganisasi}
              />
            </fieldset>
          </div>
        ) : null}

        {langkah === 2 ? (
          <div key="langkah-2" className="tab-panel-masuk space-y-6">
            <fieldset
              aria-invalid={Boolean(galatField.kategori)}
              aria-describedby={
                galatField.kategori ? "galat-kategori" : undefined
              }
            >
              <legend className="mb-2.5 text-label font-semibold text-on-surface">
                Kategori aspirasi yang ingin disampaikan{" "}
                <span className="text-[#c5221f]">*</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {DAFTAR_KATEGORI_ASPIRASI.map((opsi) => {
                  const terpilih = form.kategori === opsi;
                  return (
                    <label
                      key={opsi}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border px-4 py-2 text-[14px] font-medium transition-colors duration-150 ease-clearday has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary motion-reduce:transition-none ${
                        terpilih
                          ? "border-primary bg-primary text-on-primary shadow-[0_8px_18px_-6px_rgba(18,87,227,0.34)]"
                          : "border-[#c7d9f5] bg-surface-card text-on-surface hover:bg-surface-tray"
                      }`}
                    >
                      <input
                        type="radio"
                        name="kategori"
                        value={opsi}
                        checked={terpilih}
                        onChange={() => ubahField("kategori", opsi)}
                        className="sr-only"
                      />
                      <span>{opsi}</span>
                    </label>
                  );
                })}
              </div>
              <PesanGalatField id="galat-kategori" pesan={galatField.kategori} />

              {form.kategori === KATEGORI_LAINNYA ? (
                <div className="mt-4">
                  <label
                    htmlFor="kategori-lainnya"
                    className="mb-2 block text-label font-semibold text-on-surface"
                  >
                    Tuliskan kategori lainnya{" "}
                    <span className="text-[#c5221f]">*</span>
                  </label>
                  <input
                    id="kategori-lainnya"
                    name="kategoriLainnya"
                    type="text"
                    required
                    maxLength={BATAS_PANJANG.kategoriLainnya}
                    value={form.kategoriLainnya}
                    onChange={(event) =>
                      ubahField("kategoriLainnya", event.target.value)
                    }
                    placeholder="Sebutkan kategori aspirasi"
                    aria-invalid={Boolean(galatField.kategoriLainnya)}
                    aria-describedby={
                      galatField.kategoriLainnya
                        ? "galat-kategori-lainnya"
                        : undefined
                    }
                    className={`h-12 w-full rounded-[14px] border bg-surface-card px-4 text-body text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                      galatField.kategoriLainnya
                        ? "border-2 border-error"
                        : "border-[#b9cae3] hover:border-on-surface"
                    }`}
                  />
                  <PesanGalatField
                    id="galat-kategori-lainnya"
                    pesan={galatField.kategoriLainnya}
                  />
                </div>
              ) : null}
            </fieldset>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <label
                  htmlFor="isi-aspirasi"
                  className="text-label font-semibold text-on-surface"
                >
                  Apa aspirasi yang ingin disampaikan?{" "}
                  <span className="text-[#c5221f]">*</span>
                </label>
                <span className="shrink-0 text-[12px] tabular-nums lining-nums text-[#5a6475]">
                  {form.isiAspirasi.length}/{BATAS_PANJANG.isiAspirasi}
                </span>
              </div>
              <textarea
                id="isi-aspirasi"
                name="isiAspirasi"
                rows={3}
                required
                maxLength={BATAS_PANJANG.isiAspirasi}
                value={form.isiAspirasi}
                onChange={(event) =>
                  ubahField("isiAspirasi", event.target.value)
                }
                placeholder="Uraikan inti aspirasi, masukan, kritik, atau saran dari organisasi."
                aria-invalid={Boolean(galatField.isiAspirasi)}
                aria-describedby={
                  galatField.isiAspirasi ? "galat-isi-aspirasi" : undefined
                }
                className={`w-full rounded-[14px] border bg-surface-card px-4 py-3 text-body leading-[1.6] text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                  galatField.isiAspirasi
                    ? "border-2 border-error"
                    : "border-[#b9cae3] hover:border-on-surface"
                }`}
              />
              <PesanGalatField
                id="galat-isi-aspirasi"
                pesan={galatField.isiAspirasi}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <label
                    htmlFor="latar-belakang"
                    className="text-label font-semibold text-on-surface"
                  >
                    Permasalahan / latar belakang{" "}
                    <span className="text-[#c5221f]">*</span>
                  </label>
                  <span className="shrink-0 text-[12px] tabular-nums lining-nums text-[#5a6475]">
                    {form.latarBelakang.length}/{BATAS_PANJANG.latarBelakang}
                  </span>
                </div>
                <textarea
                  id="latar-belakang"
                  name="latarBelakang"
                  rows={4}
                  required
                  maxLength={BATAS_PANJANG.latarBelakang}
                  value={form.latarBelakang}
                  onChange={(event) =>
                    ubahField("latarBelakang", event.target.value)
                  }
                  placeholder="Ceritakan konteks atau dampak yang dirasakan."
                  aria-invalid={Boolean(galatField.latarBelakang)}
                  aria-describedby={
                    galatField.latarBelakang
                      ? "galat-latar-belakang"
                      : undefined
                  }
                  className={`w-full rounded-[14px] border bg-surface-card px-4 py-3 text-body leading-[1.6] text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    galatField.latarBelakang
                      ? "border-2 border-error"
                      : "border-[#b9cae3] hover:border-on-surface"
                  }`}
                />
                <PesanGalatField
                  id="galat-latar-belakang"
                  pesan={galatField.latarBelakang}
                />
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <label
                    htmlFor="solusi-harapan"
                    className="text-label font-semibold text-on-surface"
                  >
                    Solusi / harapan yang diusulkan{" "}
                    <span className="text-[#c5221f]">*</span>
                  </label>
                  <span className="shrink-0 text-[12px] tabular-nums lining-nums text-[#5a6475]">
                    {form.solusiHarapan.length}/{BATAS_PANJANG.solusiHarapan}
                  </span>
                </div>
                <textarea
                  id="solusi-harapan"
                  name="solusiHarapan"
                  rows={4}
                  required
                  maxLength={BATAS_PANJANG.solusiHarapan}
                  value={form.solusiHarapan}
                  onChange={(event) =>
                    ubahField("solusiHarapan", event.target.value)
                  }
                  placeholder="Tuliskan langkah perbaikan yang diharapkan."
                  aria-invalid={Boolean(galatField.solusiHarapan)}
                  aria-describedby={
                    galatField.solusiHarapan
                      ? "galat-solusi-harapan"
                      : undefined
                  }
                  className={`w-full rounded-[14px] border bg-surface-card px-4 py-3 text-body leading-[1.6] text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    galatField.solusiHarapan
                      ? "border-2 border-error"
                      : "border-[#b9cae3] hover:border-on-surface"
                  }`}
                />
                <PesanGalatField
                  id="galat-solusi-harapan"
                  pesan={galatField.solusiHarapan}
                />
              </div>
            </div>

            <fieldset
              aria-invalid={Boolean(galatField.tingkatUrgensi)}
              aria-describedby={
                galatField.tingkatUrgensi ? "galat-tingkat-urgensi" : undefined
              }
            >
              <legend className="mb-2.5 text-label font-semibold text-on-surface">
                Seberapa penting aspirasi ini untuk ditindaklanjuti?{" "}
                <span className="text-[#c5221f]">*</span>
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DAFTAR_TINGKAT_URGENSI.map((opsi) => {
                  const terpilih = form.tingkatUrgensi === opsi;
                  const gaya = KELAS_URGENSI[opsi];
                  return (
                    <label
                      key={opsi}
                      className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-[14px] border px-4 py-3 transition-colors duration-150 ease-clearday has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary motion-reduce:transition-none ${
                        terpilih
                          ? "border-primary bg-[#eef5ff] ring-1 ring-primary"
                          : "border-[#c7d9f5] bg-surface-card hover:bg-surface-tray"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tingkatUrgensi"
                        value={opsi}
                        checked={terpilih}
                        onChange={() => ubahField("tingkatUrgensi", opsi)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#1257e3]"
                      />
                      <span className="min-w-0">
                        <span
                          className={`inline-flex items-center rounded-pill px-2.5 py-0.5 text-[12px] font-semibold ${gaya.lencana}`}
                        >
                          {opsi}
                        </span>
                        <span className="mt-1 block text-[13px] text-on-surface-variant">
                          {gaya.ringkasan}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <PesanGalatField
                id="galat-tingkat-urgensi"
                pesan={galatField.tingkatUrgensi}
              />
            </fieldset>
          </div>
        ) : null}

        {langkah === 3 ? (
          <div key="langkah-3" className="tab-panel-masuk space-y-6">
            <fieldset
              aria-invalid={Boolean(galatField.adaBukti)}
              aria-describedby={
                galatField.adaBukti ? "galat-ada-bukti" : undefined
              }
            >
              <legend className="mb-2.5 text-label font-semibold text-on-surface">
                Apakah terdapat bukti atau dokumen pendukung?{" "}
                <span className="text-[#c5221f]">*</span>
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DAFTAR_ADA_BUKTI.map((opsi) => {
                  const terpilih = form.adaBukti === opsi;
                  return (
                    <label
                      key={opsi}
                      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-3 text-[15px] font-medium transition-colors duration-150 ease-clearday has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary motion-reduce:transition-none ${
                        terpilih
                          ? "border-primary bg-[#eef5ff] text-[#0e3a9c] ring-1 ring-primary"
                          : "border-[#c7d9f5] bg-surface-card text-on-surface hover:bg-surface-tray"
                      }`}
                    >
                      <input
                        type="radio"
                        name="adaBukti"
                        value={opsi}
                        checked={terpilih}
                        onChange={() => {
                          ubahField("adaBukti", opsi);
                          if (opsi === "Tidak ada") {
                            hapusBerkas();
                            ubahField("tautanBukti", "");
                          }
                        }}
                        className="h-4 w-4 shrink-0 accent-[#1257e3]"
                      />
                      <span>{opsi}</span>
                    </label>
                  );
                })}
              </div>
              <PesanGalatField id="galat-ada-bukti" pesan={galatField.adaBukti} />
            </fieldset>

            {form.adaBukti === "Ada" ? (
              <div className="space-y-5 rounded-[18px] border border-[#dce8fb] bg-[#f4f8ff] p-4 sm:p-5">
                <div>
                  <label
                    htmlFor="berkas-bukti"
                    className="mb-1.5 block text-label font-semibold text-on-surface"
                  >
                    Lampirkan bukti atau dokumen pendukung
                  </label>
                  <p className="mb-3 text-[13px] text-on-surface-variant">
                    1 berkas (PDF, JPG, PNG, WebP, atau DOCX), maksimal 3 MB.
                  </p>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      ref={inputBerkasRef}
                      id="berkas-bukti"
                      name="berkasBukti"
                      type="file"
                      accept={ACCEPT_BERKAS_BUKTI}
                      onChange={tanganiPilihBerkas}
                      className="block min-h-11 w-full rounded-[12px] border border-[#b9cae3] bg-surface-card px-3 py-2 text-[14px] text-on-surface file:mr-3 file:rounded-pill file:border-0 file:bg-tint file:px-3.5 file:py-1.5 file:text-[13px] file:font-semibold file:text-[#0e3a9c] hover:file:bg-[#cfe2fc]"
                    />
                    {berkasBukti ? (
                      <button
                        type="button"
                        onClick={hapusBerkas}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-pill border border-[#fecdca] bg-[#fef3f2] px-4 text-[13px] font-semibold text-[#b42318] transition-colors duration-150 ease-clearday hover:bg-[#fee4e2] motion-reduce:transition-none"
                      >
                        Hapus berkas
                      </button>
                    ) : null}
                  </div>

                  {berkasBukti ? (
                    <p className="mt-2 text-[13px] font-medium text-[#0e3a9c]">
                      Terpilih: {berkasBukti.name} (
                      {formatUkuranBerkas(berkasBukti.size)})
                    </p>
                  ) : null}

                  <PesanGalatField
                    id="galat-berkas-bukti"
                    pesan={galatField.berkasBukti}
                  />
                </div>

                <div>
                  <label
                    htmlFor="tautan-bukti"
                    className="mb-1.5 block text-label font-semibold text-on-surface"
                  >
                    Atau tempel tautan bukti (Google Drive / dokumen daring)
                  </label>
                  <input
                    id="tautan-bukti"
                    name="tautanBukti"
                    type="url"
                    maxLength={BATAS_PANJANG.tautanBukti}
                    value={form.tautanBukti}
                    onChange={(event) =>
                      ubahField("tautanBukti", event.target.value)
                    }
                    placeholder="https://drive.google.com/..."
                    aria-invalid={Boolean(galatField.tautanBukti)}
                    aria-describedby={
                      galatField.tautanBukti
                        ? "galat-tautan-bukti"
                        : "bantuan-tautan-bukti"
                    }
                    className={`h-12 w-full rounded-[14px] border bg-surface-card px-4 text-body text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                      galatField.tautanBukti
                        ? "border-2 border-error"
                        : "border-[#b9cae3] hover:border-on-surface"
                    }`}
                  />
                  <p
                    id="bantuan-tautan-bukti"
                    className="mt-1.5 text-[12.5px] text-on-surface-variant"
                  >
                    Gunakan tautan Google Drive jika berkas lebih dari 3 MB atau
                    berjumlah lebih dari satu.
                  </p>
                  <PesanGalatField
                    id="galat-tautan-bukti"
                    pesan={galatField.tautanBukti}
                  />
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <fieldset
                aria-invalid={Boolean(galatField.pernahDisampaikan)}
                aria-describedby={
                  galatField.pernahDisampaikan
                    ? "galat-pernah-disampaikan"
                    : undefined
                }
              >
                <legend className="mb-2.5 text-label font-semibold text-on-surface">
                  Pernah disampaikan sebelumnya?{" "}
                  <span className="text-[#c5221f]">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {DAFTAR_PERNAH_DISAMPAIKAN.map((opsi) => {
                    const terpilih = form.pernahDisampaikan === opsi;
                    return (
                      <label
                        key={opsi}
                        className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-[14px] border px-3.5 py-2.5 text-[14px] font-medium transition-colors duration-150 ease-clearday has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary motion-reduce:transition-none ${
                          terpilih
                            ? "border-primary bg-[#eef5ff] text-[#0e3a9c] ring-1 ring-primary"
                            : "border-[#c7d9f5] bg-surface-card text-on-surface hover:bg-surface-tray"
                        }`}
                      >
                        <input
                          type="radio"
                          name="pernahDisampaikan"
                          value={opsi}
                          checked={terpilih}
                          onChange={() => ubahField("pernahDisampaikan", opsi)}
                          className="h-4 w-4 shrink-0 accent-[#1257e3]"
                        />
                        <span>{opsi}</span>
                      </label>
                    );
                  })}
                </div>
                <PesanGalatField
                  id="galat-pernah-disampaikan"
                  pesan={galatField.pernahDisampaikan}
                />
              </fieldset>

              <fieldset
                aria-invalid={Boolean(galatField.bersediaDihubungi)}
                aria-describedby={
                  galatField.bersediaDihubungi
                    ? "galat-bersedia-dihubungi"
                    : undefined
                }
              >
                <legend className="mb-2.5 text-label font-semibold text-on-surface">
                  Bersedia dihubungi lebih lanjut?{" "}
                  <span className="text-[#c5221f]">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {DAFTAR_BERSEDIA_DIHUBUNGI.map((opsi) => {
                    const terpilih = form.bersediaDihubungi === opsi;
                    return (
                      <label
                        key={opsi}
                        className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-[14px] border px-3.5 py-2.5 text-[14px] font-medium transition-colors duration-150 ease-clearday has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary motion-reduce:transition-none ${
                          terpilih
                            ? "border-primary bg-[#eef5ff] text-[#0e3a9c] ring-1 ring-primary"
                            : "border-[#c7d9f5] bg-surface-card text-on-surface hover:bg-surface-tray"
                        }`}
                      >
                        <input
                          type="radio"
                          name="bersediaDihubungi"
                          value={opsi}
                          checked={terpilih}
                          onChange={() => {
                            ubahField("bersediaDihubungi", opsi);
                            if (opsi === "Tidak bersedia") {
                              ubahField("kontakPerwakilan", "");
                            }
                          }}
                          className="h-4 w-4 shrink-0 accent-[#1257e3]"
                        />
                        <span>{opsi}</span>
                      </label>
                    );
                  })}
                </div>
                <PesanGalatField
                  id="galat-bersedia-dihubungi"
                  pesan={galatField.bersediaDihubungi}
                />
              </fieldset>
            </div>

            {form.bersediaDihubungi === "Bersedia" ? (
              <div>
                <label
                  htmlFor="kontak-perwakilan"
                  className="mb-2 block text-label font-semibold text-on-surface"
                >
                  Kontak perwakilan (WhatsApp atau Email){" "}
                  <span className="font-normal text-[#5a6475]">(opsional)</span>
                </label>
                <input
                  id="kontak-perwakilan"
                  name="kontakPerwakilan"
                  type="text"
                  maxLength={BATAS_PANJANG.kontakPerwakilan}
                  value={form.kontakPerwakilan}
                  onChange={(event) =>
                    ubahField("kontakPerwakilan", event.target.value)
                  }
                  placeholder="Contoh: 08xx-xxxx-xxxx atau nama@untan.ac.id"
                  aria-invalid={Boolean(galatField.kontakPerwakilan)}
                  aria-describedby={
                    galatField.kontakPerwakilan
                      ? "galat-kontak-perwakilan"
                      : undefined
                  }
                  className={`h-12 w-full rounded-[14px] border bg-surface-card px-4 text-body text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                    galatField.kontakPerwakilan
                      ? "border-2 border-error"
                      : "border-[#b9cae3] hover:border-on-surface"
                  }`}
                />
                <PesanGalatField
                  id="galat-kontak-perwakilan"
                  pesan={galatField.kontakPerwakilan}
                />
              </div>
            ) : null}

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <label
                  htmlFor="catatan-tambahan"
                  className="text-label font-semibold text-on-surface"
                >
                  Catatan tambahan{" "}
                  <span className="font-normal text-[#5a6475]">(opsional)</span>
                </label>
                <span className="shrink-0 text-[12px] tabular-nums lining-nums text-[#5a6475]">
                  {form.catatanTambahan.length}/{BATAS_PANJANG.catatanTambahan}
                </span>
              </div>
              <textarea
                id="catatan-tambahan"
                name="catatanTambahan"
                rows={3}
                maxLength={BATAS_PANJANG.catatanTambahan}
                value={form.catatanTambahan}
                onChange={(event) =>
                  ubahField("catatanTambahan", event.target.value)
                }
                placeholder="Informasi tambahan bila ada."
                aria-invalid={Boolean(galatField.catatanTambahan)}
                aria-describedby={
                  galatField.catatanTambahan
                    ? "galat-catatan-tambahan"
                    : undefined
                }
                className={`w-full rounded-[14px] border bg-surface-card px-4 py-3 text-body leading-[1.6] text-on-surface placeholder:text-[#5a6475] transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                  galatField.catatanTambahan
                    ? "border-2 border-error"
                    : "border-[#b9cae3] hover:border-on-surface"
                }`}
              />
              <PesanGalatField
                id="galat-catatan-tambahan"
                pesan={galatField.catatanTambahan}
              />
            </div>

            <div className="rounded-[16px] border border-[#dce8fb] bg-[#f4f8ff] p-4">
              <p className="text-[12.5px] font-semibold text-[#0e3a9c]">
                Ringkasan Singkat
              </p>
              <dl className="mt-2.5 grid grid-cols-1 gap-x-4 gap-y-2 text-[13.5px] sm:grid-cols-2">
                <div>
                  <dt className="text-on-surface-variant">Organisasi</dt>
                  <dd className="truncate font-semibold text-on-surface">
                    {form.namaOrganisasi || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-on-surface-variant">Perwakilan</dt>
                  <dd className="truncate font-semibold text-on-surface">
                    {form.namaPerwakilan || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-on-surface-variant">Kategori</dt>
                  <dd className="truncate font-semibold text-on-surface">
                    {kategoriRingkasan}
                  </dd>
                </div>
                <div>
                  <dt className="text-on-surface-variant">Tingkat Urgensi</dt>
                  <dd className="font-semibold text-on-surface">
                    {form.tingkatUrgensi || "-"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center">
            {langkah > 1 ? (
              <button
                type="button"
                onClick={() =>
                  periksaDanPindahLangkah((langkah - 1) as NomorLangkah)
                }
                className="inline-flex min-h-12 w-full items-center justify-center rounded-pill border border-[#c7d9f5] bg-surface-card px-5 text-button font-medium text-[#0e3a9c] transition-colors duration-150 ease-clearday hover:bg-[#eef5ff] motion-reduce:transition-none sm:w-auto"
              >
                Kembali
              </button>
            ) : (
              <p className="text-[13px] font-medium tabular-nums lining-nums text-on-surface-variant">
                Langkah {langkah} dari 3
              </p>
            )}
          </div>

          {langkah < 3 ? (
            <button
              key="tombol-lanjut"
              type="button"
              onClick={() =>
                periksaDanPindahLangkah((langkah + 1) as NomorLangkah)
              }
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-pill bg-primary px-6 text-button font-semibold text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
            >
              <span>
                {langkah === 1
                  ? "Lanjut ke Isi Aspirasi"
                  : "Lanjut ke Bukti & Kirim"}
              </span>
              <IkonPanahKanan />
            </button>
          ) : (
            <button
              key="tombol-kirim"
              type="submit"
              disabled={sedangKirim}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-pill bg-primary px-7 text-button font-semibold text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed disabled:opacity-70 motion-reduce:transition-none"
            >
              <span>
                {sedangKirim ? "Mengirim aspirasi..." : "Kirim Aspirasi"}
              </span>
              {sedangKirim ? null : <IkonPanahKanan />}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
