import { validasiPathBerkasBaru } from "@/lib/dokumen-unggah";

const AWALAN_PATH_DOKUMEN_HUKUM = "/storage/v1/object/public/dokumen-hukum/";
const AWALAN_PATH_GAMBAR_PENGUMUMAN =
  "/storage/v1/object/public/gambar-pengumuman/";
const AWALAN_PATH_FOTO_ANGGOTA = "/storage/v1/object/public/foto-anggota/";
const PANJANG_MAKS_NAMA_BERKAS = 80;
const AKHIRAN_PDF = ".pdf";

function ambilHostSupabase(): string | null {
  const mentah = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!mentah) {
    return null;
  }

  try {
    const url = new URL(mentah);
    if (url.protocol !== "https:") {
      return null;
    }
    return url.host;
  } catch {
    return null;
  }
}

function validasiUrlStoragePublik(
  alamat: string | null | undefined,
  awalanPath: string,
): string | null {
  const kandidat = alamat?.trim();
  if (!kandidat) {
    return null;
  }

  const hostResmi = ambilHostSupabase();
  if (!hostResmi) {
    return null;
  }

  try {
    const url = new URL(kandidat);
    if (url.protocol !== "https:") {
      return null;
    }
    if (url.username || url.password) {
      return null;
    }
    if (url.host !== hostResmi) {
      return null;
    }
    if (
      !url.pathname.startsWith(awalanPath) ||
      url.pathname.length <= awalanPath.length
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function validasiUrlDokumenHukum(
  alamat: string | null | undefined,
): string | null {
  return validasiUrlStoragePublik(alamat, AWALAN_PATH_DOKUMEN_HUKUM);
}

export function buatUrlPublikDokumenHukum(
  pathBerkas: string | null | undefined,
): string | null {
  const pathValid = validasiPathBerkasBaru(pathBerkas);
  if (!pathValid) {
    return null;
  }

  const hostResmi = ambilHostSupabase();
  if (!hostResmi) {
    return null;
  }

  return validasiUrlDokumenHukum(
    `https://${hostResmi}${AWALAN_PATH_DOKUMEN_HUKUM}${pathValid}`,
  );
}

export function ekstrakPathDokumenHukum(
  alamat: string | null | undefined,
): string | null {
  const urlValid = validasiUrlDokumenHukum(alamat);
  if (!urlValid) {
    return null;
  }

  try {
    const url = new URL(urlValid);
    const sisaPath = url.pathname.slice(AWALAN_PATH_DOKUMEN_HUKUM.length);
    const decoded = decodeURIComponent(sisaPath);
    if (
      !decoded ||
      decoded.startsWith("/") ||
      decoded.includes("..") ||
      decoded.includes("\\")
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function validasiUrlGambarPengumuman(
  alamat: string | null | undefined,
): string | null {
  return validasiUrlStoragePublik(alamat, AWALAN_PATH_GAMBAR_PENGUMUMAN);
}

export function ekstrakPathGambarPengumuman(
  alamat: string | null | undefined,
): string | null {
  const urlValid = validasiUrlGambarPengumuman(alamat);
  if (!urlValid) {
    return null;
  }

  try {
    const url = new URL(urlValid);
    const sisaPath = url.pathname.slice(AWALAN_PATH_GAMBAR_PENGUMUMAN.length);
    const decoded = decodeURIComponent(sisaPath);
    if (!decoded || decoded.startsWith("/") || decoded.includes("..")) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function validasiUrlFotoAnggota(
  alamat: string | null | undefined,
): string | null {
  return validasiUrlStoragePublik(alamat, AWALAN_PATH_FOTO_ANGGOTA);
}

export function ekstrakPathFotoAnggota(
  alamat: string | null | undefined,
): string | null {
  const urlValid = validasiUrlFotoAnggota(alamat);
  if (!urlValid) {
    return null;
  }

  try {
    const url = new URL(urlValid);
    const sisaPath = url.pathname.slice(AWALAN_PATH_FOTO_ANGGOTA.length);
    const decoded = decodeURIComponent(sisaPath);
    if (!decoded || decoded.startsWith("/") || decoded.includes("..")) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function buatNamaBerkasPdf(judul: string): string {
  const batasDasar = PANJANG_MAKS_NAMA_BERKAS - AKHIRAN_PDF.length;
  const dasar = judul
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, batasDasar)
    .replace(/-+$/g, "");

  return `${dasar || "dokumen-hukum"}${AKHIRAN_PDF}`;
}

export function buatUrlUnduhDokumen(
  alamat: string | null | undefined,
  judul: string,
): string | null {
  const urlValid = validasiUrlDokumenHukum(alamat);
  if (!urlValid) {
    return null;
  }

  const url = new URL(urlValid);
  url.searchParams.set("download", buatNamaBerkasPdf(judul));
  return url.toString();
}
