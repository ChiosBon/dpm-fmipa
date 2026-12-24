export const BATAS_UKURAN_GAMBAR_BYTES = 2 * 1024 * 1024;
export const BUCKET_GAMBAR_PENGUMUMAN = "gambar-pengumuman";
export const BUCKET_FOTO_ANGGOTA = "foto-anggota";

export type BucketGambarPublik =
  | typeof BUCKET_GAMBAR_PENGUMUMAN
  | typeof BUCKET_FOTO_ANGGOTA;

export type TipeGambarDiizinkan = "jpeg" | "png" | "webp";

const TANDA_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

export function deteksiTipeGambar(
  bytes: Uint8Array,
): TipeGambarDiizinkan | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  if (
    bytes.length >= TANDA_PNG.length &&
    TANDA_PNG.every((nilai, indeks) => bytes[indeks] === nilai)
  ) {
    return "png";
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  return null;
}

export function ekstensiDariTipeGambar(tipe: TipeGambarDiizinkan): string {
  switch (tipe) {
    case "jpeg":
      return "jpg";
    case "png":
      return "png";
    case "webp":
      return "webp";
  }
}

export function mimeDariTipeGambar(tipe: TipeGambarDiizinkan): string {
  switch (tipe) {
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
  }
}

const POLA_PATH_FOTO_BARU =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export function buatNamaBerkasFoto(tipe: TipeGambarDiizinkan): string {
  return `${crypto.randomUUID().toLowerCase()}.${ekstensiDariTipeGambar(tipe)}`;
}

export function validasiPathFotoBaru(
  path: string | null | undefined,
): string | null {
  if (typeof path !== "string") {
    return null;
  }

  return POLA_PATH_FOTO_BARU.test(path) ? path : null;
}
