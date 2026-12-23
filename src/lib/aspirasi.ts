export const DAFTAR_JENIS_ORGANISASI = [
  "Himpunan Mahasiswa (HIMA)",
  "Unit Kegiatan Mahasiswa (UKM)",
] as const;

export type JenisOrganisasi = (typeof DAFTAR_JENIS_ORGANISASI)[number];

export const KATEGORI_LAINNYA = "Yang lain" as const;

export const DAFTAR_KATEGORI_ASPIRASI = [
  "Fasilitas sarana dan prasarana",
  "Akademik dan perkuliahan",
  "Administrasi dan birokrasi fakultas",
  "Kegiatan kemahasiswaan",
  "Pengembangan organisasi",
  "Pendanaan dan anggaran organisasi",
  "Hubungan antar organisasi dan mahasiswa",
  "Kesejahteraan mahasiswa",
  "Kebijakan fakultas",
  KATEGORI_LAINNYA,
] as const;

export type KategoriAspirasi = (typeof DAFTAR_KATEGORI_ASPIRASI)[number];

export const DAFTAR_TINGKAT_URGENSI = [
  "Sangat mendesak",
  "Penting",
  "Cukup penting",
  "Tidak mendesak",
] as const;

export type TingkatUrgensi = (typeof DAFTAR_TINGKAT_URGENSI)[number];

export const DAFTAR_ADA_BUKTI = ["Ada", "Tidak ada"] as const;
export type AdaBukti = (typeof DAFTAR_ADA_BUKTI)[number];

export const DAFTAR_PERNAH_DISAMPAIKAN = ["Pernah", "Belum pernah"] as const;
export type PernahDisampaikan = (typeof DAFTAR_PERNAH_DISAMPAIKAN)[number];

export const DAFTAR_BERSEDIA_DIHUBUNGI = [
  "Bersedia",
  "Tidak bersedia",
] as const;
export type BersediaDihubungi = (typeof DAFTAR_BERSEDIA_DIHUBUNGI)[number];

export const MAKS_UKURAN_BUKTI_BYTE = 3 * 1024 * 1024;
export const ACCEPT_BERKAS_BUKTI = ".pdf,.jpg,.jpeg,.png,.webp,.docx";

export const TIPE_MIME_BUKTI_DIIZINKAN = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export type TipeMimeBukti = (typeof TIPE_MIME_BUKTI_DIIZINKAN)[number];

export const BATAS_PANJANG = {
  namaOrganisasi: 150,
  namaPerwakilan: 150,
  kategoriLainnya: 120,
  isiAspirasi: 3000,
  latarBelakang: 3000,
  solusiHarapan: 3000,
  kontakPerwakilan: 120,
  tautanBukti: 500,
  catatanTambahan: 1500,
} as const;

export interface DataAspirasiValid {
  namaOrganisasi: string;
  jenisOrganisasi: JenisOrganisasi;
  namaPerwakilan: string;
  kategori: KategoriAspirasi;
  kategoriLainnya: string;
  kategoriAkhir: string;
  isiAspirasi: string;
  latarBelakang: string;
  solusiHarapan: string;
  tingkatUrgensi: TingkatUrgensi;
  adaBukti: AdaBukti;
  tautanBukti: string;
  pernahDisampaikan: PernahDisampaikan;
  bersediaDihubungi: BersediaDihubungi;
  kontakPerwakilan: string;
  catatanTambahan: string;
}

export type HasilValidasiAspirasi =
  | { valid: true; data: DataAspirasiValid }
  | { valid: false; galat: Record<string, string> };

function termasukDalam<T extends string>(
  daftar: readonly T[],
  nilai: string,
): nilai is T {
  return (daftar as readonly string[]).includes(nilai);
}

export function validasiTautanBukti(mentah: string): string | null {
  const bersih = mentah.trim();
  if (!bersih) {
    return "";
  }
  if (bersih.length > BATAS_PANJANG.tautanBukti) {
    return null;
  }

  try {
    const url = new URL(bersih);
    if (url.protocol !== "https:") {
      return null;
    }
    if (url.username || url.password || !url.hostname) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function amankanSelSpreadsheet(nilai: string): string {
  const bersih = nilai.trim();
  if (!bersih) {
    return "";
  }
  if (/^[=+\-@\t\r]/.test(bersih)) {
    return `'${bersih}`;
  }
  return bersih;
}

export function periksaSignatureBerkas(
  bytes: Uint8Array,
  mime: string,
): boolean {
  if (mime === "application/pdf") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  if (mime === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mime === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mime === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  if (
    mime ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      bytes[2] === 0x03 &&
      bytes[3] === 0x04
    );
  }

  return false;
}

export function validasiDataAspirasi(
  input: Record<string, string>,
): HasilValidasiAspirasi {
  const galat: Record<string, string> = {};

  const namaOrganisasi = (input.namaOrganisasi ?? "").trim();
  const jenisOrganisasi = (input.jenisOrganisasi ?? "").trim();
  const namaPerwakilan = (input.namaPerwakilan ?? "").trim();
  const kategori = (input.kategori ?? "").trim();
  const kategoriLainnya = (input.kategoriLainnya ?? "").trim();
  const isiAspirasi = (input.isiAspirasi ?? "").trim();
  const latarBelakang = (input.latarBelakang ?? "").trim();
  const solusiHarapan = (input.solusiHarapan ?? "").trim();
  const tingkatUrgensi = (input.tingkatUrgensi ?? "").trim();
  const adaBukti = (input.adaBukti ?? "").trim();
  const tautanBuktiMentah = (input.tautanBukti ?? "").trim();
  const pernahDisampaikan = (input.pernahDisampaikan ?? "").trim();
  const bersediaDihubungi = (input.bersediaDihubungi ?? "").trim();
  const kontakPerwakilan = (input.kontakPerwakilan ?? "").trim();
  const catatanTambahan = (input.catatanTambahan ?? "").trim();

  if (!namaOrganisasi) {
    galat.namaOrganisasi = "Nama organisasi wajib diisi.";
  } else if (namaOrganisasi.length > BATAS_PANJANG.namaOrganisasi) {
    galat.namaOrganisasi = `Nama organisasi maksimal ${BATAS_PANJANG.namaOrganisasi} karakter.`;
  }

  if (!termasukDalam(DAFTAR_JENIS_ORGANISASI, jenisOrganisasi)) {
    galat.jenisOrganisasi = "Pilih jenis organisasi.";
  }

  if (!namaPerwakilan) {
    galat.namaPerwakilan = "Nama perwakilan organisasi wajib diisi.";
  } else if (namaPerwakilan.length > BATAS_PANJANG.namaPerwakilan) {
    galat.namaPerwakilan = `Nama perwakilan maksimal ${BATAS_PANJANG.namaPerwakilan} karakter.`;
  }

  if (!termasukDalam(DAFTAR_KATEGORI_ASPIRASI, kategori)) {
    galat.kategori = "Pilih kategori aspirasi.";
  } else if (kategori === KATEGORI_LAINNYA) {
    if (!kategoriLainnya) {
      galat.kategoriLainnya = "Tuliskan kategori aspirasi lainnya.";
    } else if (kategoriLainnya.length > BATAS_PANJANG.kategoriLainnya) {
      galat.kategoriLainnya = `Kategori lainnya maksimal ${BATAS_PANJANG.kategoriLainnya} karakter.`;
    }
  }

  if (!isiAspirasi) {
    galat.isiAspirasi = "Aspirasi yang ingin disampaikan wajib diisi.";
  } else if (isiAspirasi.length > BATAS_PANJANG.isiAspirasi) {
    galat.isiAspirasi = `Isi aspirasi maksimal ${BATAS_PANJANG.isiAspirasi} karakter.`;
  }

  if (!latarBelakang) {
    galat.latarBelakang = "Permasalahan atau latar belakang wajib diisi.";
  } else if (latarBelakang.length > BATAS_PANJANG.latarBelakang) {
    galat.latarBelakang = `Latar belakang maksimal ${BATAS_PANJANG.latarBelakang} karakter.`;
  }

  if (!solusiHarapan) {
    galat.solusiHarapan = "Solusi atau harapan yang diusulkan wajib diisi.";
  } else if (solusiHarapan.length > BATAS_PANJANG.solusiHarapan) {
    galat.solusiHarapan = `Solusi atau harapan maksimal ${BATAS_PANJANG.solusiHarapan} karakter.`;
  }

  if (!termasukDalam(DAFTAR_TINGKAT_URGENSI, tingkatUrgensi)) {
    galat.tingkatUrgensi = "Pilih tingkat kepentingan aspirasi.";
  }

  if (!termasukDalam(DAFTAR_ADA_BUKTI, adaBukti)) {
    galat.adaBukti = "Pilih ketersediaan bukti atau dokumen pendukung.";
  }

  let tautanBuktiValid = "";
  if (adaBukti === "Ada" && tautanBuktiMentah) {
    const hasilUrl = validasiTautanBukti(tautanBuktiMentah);
    if (hasilUrl === null) {
      galat.tautanBukti =
        "Tautan bukti harus diawali https:// dan berformat alamat web yang valid.";
    } else {
      tautanBuktiValid = hasilUrl;
    }
  }

  if (!termasukDalam(DAFTAR_PERNAH_DISAMPAIKAN, pernahDisampaikan)) {
    galat.pernahDisampaikan =
      "Pilih apakah aspirasi pernah disampaikan sebelumnya.";
  }

  if (!termasukDalam(DAFTAR_BERSEDIA_DIHUBUNGI, bersediaDihubungi)) {
    galat.bersediaDihubungi =
      "Pilih kesediaan organisasi untuk dihubungi lebih lanjut.";
  }

  if (kontakPerwakilan.length > BATAS_PANJANG.kontakPerwakilan) {
    galat.kontakPerwakilan = `Kontak perwakilan maksimal ${BATAS_PANJANG.kontakPerwakilan} karakter.`;
  }

  if (catatanTambahan.length > BATAS_PANJANG.catatanTambahan) {
    galat.catatanTambahan = `Catatan tambahan maksimal ${BATAS_PANJANG.catatanTambahan} karakter.`;
  }

  if (Object.keys(galat).length > 0) {
    return { valid: false, galat };
  }

  const kategoriValid = kategori as KategoriAspirasi;
  const kategoriAkhir =
    kategoriValid === KATEGORI_LAINNYA
      ? `Yang lain: ${kategoriLainnya}`
      : kategoriValid;

  return {
    valid: true,
    data: {
      namaOrganisasi,
      jenisOrganisasi: jenisOrganisasi as JenisOrganisasi,
      namaPerwakilan,
      kategori: kategoriValid,
      kategoriLainnya: kategoriValid === KATEGORI_LAINNYA ? kategoriLainnya : "",
      kategoriAkhir,
      isiAspirasi,
      latarBelakang,
      solusiHarapan,
      tingkatUrgensi: tingkatUrgensi as TingkatUrgensi,
      adaBukti: adaBukti as AdaBukti,
      tautanBukti: tautanBuktiValid,
      pernahDisampaikan: pernahDisampaikan as PernahDisampaikan,
      bersediaDihubungi: bersediaDihubungi as BersediaDihubungi,
      kontakPerwakilan:
        bersediaDihubungi === "Bersedia" ? kontakPerwakilan : "",
      catatanTambahan,
    },
  };
}
