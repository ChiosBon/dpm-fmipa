import { NextResponse, type NextRequest } from "next/server";
import {
  amankanSelSpreadsheet,
  MAKS_UKURAN_BUKTI_BYTE,
  periksaSignatureBerkas,
  TIPE_MIME_BUKTI_DIIZINKAN,
  validasiDataAspirasi,
  type TipeMimeBukti,
} from "@/lib/aspirasi";

const BATAS_KIRIM_PER_JENDELA = 5;
const DURASI_JENDELA_MS = 10 * 60 * 1000;
const BATAS_IP_TERSIMPAN = 500;
const BATAS_WAKTU_SCRIPT_MS = 20_000;

const riwayatKirimPerIp = new Map<string, number[]>();

const FORMATTER_WAKTU_WIB = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  dateStyle: "medium",
  timeStyle: "short",
});

function ambilAlamatIp(request: NextRequest): string {
  const diteruskan = request.headers.get("x-forwarded-for");
  if (diteruskan) {
    const pertama = diteruskan.split(",")[0]?.trim();
    if (pertama) {
      return pertama;
    }
  }
  return request.headers.get("x-real-ip")?.trim() || "lokal";
}

function periksaBatasKirim(ip: string): boolean {
  const sekarang = Date.now();

  if (riwayatKirimPerIp.size > BATAS_IP_TERSIMPAN) {
    for (const [kunci, daftar] of riwayatKirimPerIp.entries()) {
      const aktif = daftar.filter((waktu) => sekarang - waktu < DURASI_JENDELA_MS);
      if (aktif.length === 0) {
        riwayatKirimPerIp.delete(kunci);
      } else {
        riwayatKirimPerIp.set(kunci, aktif);
      }
    }
  }

  const daftarLama = riwayatKirimPerIp.get(ip) ?? [];
  const daftarAktif = daftarLama.filter(
    (waktu) => sekarang - waktu < DURASI_JENDELA_MS,
  );

  if (daftarAktif.length >= BATAS_KIRIM_PER_JENDELA) {
    riwayatKirimPerIp.set(ip, daftarAktif);
    return false;
  }

  daftarAktif.push(sekarang);
  riwayatKirimPerIp.set(ip, daftarAktif);
  return true;
}

function validasiUrlAppsScript(mentah: string | undefined): string | null {
  const bersih = mentah?.trim();
  if (!bersih) {
    return null;
  }

  try {
    const url = new URL(bersih);
    if (url.protocol !== "https:") {
      return null;
    }
    if (url.username || url.password) {
      return null;
    }
    if (
      url.hostname !== "script.google.com" ||
      !url.pathname.startsWith("/macros/s/")
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function bersihkanNamaBerkas(namaAsli: string): string {
  const bersih = namaAsli
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
  return bersih || "lampiran-aspirasi";
}

function ambilTeks(formData: FormData, kunci: string): string {
  const nilai = formData.get(kunci);
  return typeof nilai === "string" ? nilai : "";
}

export async function POST(request: NextRequest) {
  const ip = ambilAlamatIp(request);
  if (!periksaBatasKirim(ip)) {
    return NextResponse.json(
      {
        ok: false,
        pesan:
          "Terlalu banyak kiriman dalam waktu singkat. Silakan coba lagi beberapa menit lagi.",
      },
      { status: 429 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        pesan: "Format data formulir tidak valid. Silakan coba kirim ulang.",
      },
      { status: 400 },
    );
  }

  // Honeypot anti-bot: langsung kembalikan sukses palsu jika kolom tersembunyi terisi.
  if (ambilTeks(formData, "situsWeb").trim()) {
    return NextResponse.json({
      ok: true,
      pesan: "Aspirasi berhasil dikirim.",
    });
  }

  const hasilValidasi = validasiDataAspirasi({
    namaOrganisasi: ambilTeks(formData, "namaOrganisasi"),
    jenisOrganisasi: ambilTeks(formData, "jenisOrganisasi"),
    namaPerwakilan: ambilTeks(formData, "namaPerwakilan"),
    kategori: ambilTeks(formData, "kategori"),
    kategoriLainnya: ambilTeks(formData, "kategoriLainnya"),
    isiAspirasi: ambilTeks(formData, "isiAspirasi"),
    latarBelakang: ambilTeks(formData, "latarBelakang"),
    solusiHarapan: ambilTeks(formData, "solusiHarapan"),
    tingkatUrgensi: ambilTeks(formData, "tingkatUrgensi"),
    adaBukti: ambilTeks(formData, "adaBukti"),
    tautanBukti: ambilTeks(formData, "tautanBukti"),
    pernahDisampaikan: ambilTeks(formData, "pernahDisampaikan"),
    bersediaDihubungi: ambilTeks(formData, "bersediaDihubungi"),
    kontakPerwakilan: ambilTeks(formData, "kontakPerwakilan"),
    catatanTambahan: ambilTeks(formData, "catatanTambahan"),
  });

  if (!hasilValidasi.valid) {
    return NextResponse.json(
      {
        ok: false,
        pesan: "Mohon periksa kembali isian yang masih kurang atau belum sesuai.",
        galat: hasilValidasi.galat,
      },
      { status: 400 },
    );
  }

  const data = hasilValidasi.data;

  let berkasSiap: {
    nama: string;
    mimeType: TipeMimeBukti;
    base64: string;
  } | null = null;

  if (data.adaBukti === "Ada") {
    const nilaiBerkas = formData.get("berkasBukti");
    if (nilaiBerkas instanceof File && nilaiBerkas.size > 0) {
      if (nilaiBerkas.size > MAKS_UKURAN_BUKTI_BYTE) {
        return NextResponse.json(
          {
            ok: false,
            pesan:
              "Ukuran berkas melebihi batas 3 MB. Untuk berkas lebih besar, unggah ke Google Drive lalu tempel tautannya.",
            galat: {
              berkasBukti: "Ukuran berkas maksimal 3 MB.",
            },
          },
          { status: 413 },
        );
      }

      const mime = nilaiBerkas.type;
      if (!(TIPE_MIME_BUKTI_DIIZINKAN as readonly string[]).includes(mime)) {
        return NextResponse.json(
          {
            ok: false,
            pesan:
              "Format berkas belum didukung. Gunakan PDF, JPG, PNG, WebP, atau DOCX.",
            galat: {
              berkasBukti: "Gunakan berkas PDF, JPG, PNG, WebP, atau DOCX.",
            },
          },
          { status: 400 },
        );
      }

      const arrayBuffer = await nilaiBerkas.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);

      if (!periksaSignatureBerkas(bytes, mime)) {
        return NextResponse.json(
          {
            ok: false,
            pesan: "Isi berkas tidak sesuai dengan format yang dipilih.",
            galat: {
              berkasBukti: "Berkas rusak atau ekstensi tidak sesuai isi.",
            },
          },
          { status: 400 },
        );
      }

      berkasSiap = {
        nama: bersihkanNamaBerkas(nilaiBerkas.name),
        mimeType: mime as TipeMimeBukti,
        base64: Buffer.from(bytes).toString("base64"),
      };
    }
  }

  const scriptUrl = validasiUrlAppsScript(process.env.ASPIRASI_SCRIPT_URL);
  const scriptSecret = process.env.ASPIRASI_SCRIPT_SECRET?.trim() ?? "";

  if (!scriptUrl || !scriptSecret) {
    return NextResponse.json(
      {
        ok: false,
        kode: "BELUM_DIKONFIGURASI",
        pesan:
          "Koneksi penyimpanan Google Sheets belum diaktifkan oleh pengurus DPM FMIPA.",
      },
      { status: 503 },
    );
  }

  const waktuWib = `${FORMATTER_WAKTU_WIB.format(new Date())} WIB`;

  const payload = {
    secret: scriptSecret,
    waktuWib,
    namaOrganisasi: amankanSelSpreadsheet(data.namaOrganisasi),
    jenisOrganisasi: amankanSelSpreadsheet(data.jenisOrganisasi),
    namaPerwakilan: amankanSelSpreadsheet(data.namaPerwakilan),
    kategoriAkhir: amankanSelSpreadsheet(data.kategoriAkhir),
    isiAspirasi: amankanSelSpreadsheet(data.isiAspirasi),
    latarBelakang: amankanSelSpreadsheet(data.latarBelakang),
    solusiHarapan: amankanSelSpreadsheet(data.solusiHarapan),
    tingkatUrgensi: amankanSelSpreadsheet(data.tingkatUrgensi),
    adaBukti: amankanSelSpreadsheet(data.adaBukti),
    tautanBukti: amankanSelSpreadsheet(data.tautanBukti),
    berkas: berkasSiap,
    pernahDisampaikan: amankanSelSpreadsheet(data.pernahDisampaikan),
    bersediaDihubungi: amankanSelSpreadsheet(data.bersediaDihubungi),
    kontakPerwakilan: amankanSelSpreadsheet(data.kontakPerwakilan),
    catatanTambahan: amankanSelSpreadsheet(data.catatanTambahan),
  };

  try {
    const responsScript = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: AbortSignal.timeout(BATAS_WAKTU_SCRIPT_MS),
      cache: "no-store",
    });

    if (!responsScript.ok) {
      return NextResponse.json(
        {
          ok: false,
          pesan:
            "Gagal menyimpan aspirasi ke lembar rekap. Silakan coba beberapa saat lagi.",
        },
        { status: 502 },
      );
    }

    const hasilJson = (await responsScript.json().catch(() => null)) as {
      ok?: boolean;
      periode?: string;
    } | null;

    if (!hasilJson?.ok) {
      return NextResponse.json(
        {
          ok: false,
          pesan:
            "Gagal memverifikasi penyimpanan aspirasi. Silakan coba beberapa saat lagi.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      periode: hasilJson.periode ?? null,
      pesan:
        "Aspirasi berhasil dikirim dan tercatat di Ruang Aspirasi DPM FMIPA.",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        pesan:
          "Koneksi ke lembar rekap sedang terganggu atau melampaui batas waktu. Silakan coba kirim ulang.",
      },
      { status: 502 },
    );
  }
}
