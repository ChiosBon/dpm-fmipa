const POLA_SCRIPT_STYLE = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
const POLA_TAG_BLOK =
  /<\/?(?:p|div|br|li|ul|ol|h[1-6]|blockquote|tr|td|th|section|article|header|footer|hr)\b[^>]*>/gi;
const POLA_TAG_LAIN = /<[^>]*>/g;
const POLA_ENTITAS_SPASI = /&(?:nbsp|#160|#x0*a0);/gi;
const POLA_ENTITAS_LAIN = /&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);/gi;

export function buatCuplikan(html: string, panjangMaks: number): string {
  if (!html || !Number.isFinite(panjangMaks) || panjangMaks <= 0) {
    return "";
  }

  const batas = Math.floor(panjangMaks);

  // Ganti tag blok menjadi spasi terlebih dahulu agar kata antarparagraf tidak menempel.
  const teksBersih = html
    .replace(POLA_SCRIPT_STYLE, " ")
    .replace(POLA_TAG_BLOK, " ")
    .replace(POLA_TAG_LAIN, "")
    .replace(POLA_ENTITAS_SPASI, " ")
    .replace(POLA_ENTITAS_LAIN, "")
    .replace(/\s+/g, " ")
    .trim();

  if (teksBersih.length <= batas) {
    return teksBersih;
  }

  let potongan = teksBersih.slice(0, batas);
  const memotongTengahKata = !/\s/.test(teksBersih[batas] ?? "");

  if (memotongTengahKata) {
    const spasiTerakhir = potongan.lastIndexOf(" ");
    if (spasiTerakhir > 0) {
      potongan = potongan.slice(0, spasiTerakhir);
    }
  }

  const hasil = potongan.replace(/[\s.,;:]+$/, "");
  return `${hasil || potongan.trim()}...`;
}
