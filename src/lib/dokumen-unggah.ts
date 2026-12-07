export const BATAS_UKURAN_PDF_BYTES = 10 * 1024 * 1024;
export const BUCKET_DOKUMEN_HUKUM = "dokumen-hukum";

const TANDA_PDF = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // %PDF-

const POLA_PATH_BERKAS_BARU =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/;

export function adalahPdf(bytes: Uint8Array): boolean {
  if (bytes.length < TANDA_PDF.length) {
    return false;
  }

  return TANDA_PDF.every((nilai, indeks) => bytes[indeks] === nilai);
}

export function buatNamaBerkasPdf(): string {
  return `${crypto.randomUUID().toLowerCase()}.pdf`;
}

export function validasiPathBerkasBaru(
  path: string | null | undefined,
): string | null {
  if (typeof path !== "string") {
    return null;
  }

  return POLA_PATH_BERKAS_BARU.test(path) ? path : null;
}

export function formatUkuranBerkas(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 B";
  }

  if (bytes < 1024) {
    return `${Math.round(bytes)} B`;
  }

  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1).replace(".", ",")} KB`;
  }

  const mb = kb / 1024;
  return `${mb.toFixed(2).replace(".", ",")} MB`;
}
