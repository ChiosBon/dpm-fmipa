export const PANJANG_MAKS_PENCARIAN = 100;

export function bersihkanKataKunci(mentah?: string | null): string {
  if (!mentah) {
    return "";
  }

  // Buang karakter sintaks PostgREST dan wildcard LIKE sebelum masuk query pencarian.
  return mentah
    .replace(/[\x00-\x1f\x7f,()%_*\\"']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, PANJANG_MAKS_PENCARIAN)
    .trim();
}
