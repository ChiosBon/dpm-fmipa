import type { JabatanAnggota, NomorKomisi } from "@/lib/tipe";

const ANGKA_ROMAWI_KOMISI: Record<NomorKomisi, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
};

export function labelKomisi(komisi: NomorKomisi): string {
  return `Komisi ${ANGKA_ROMAWI_KOMISI[komisi]}`;
}

export function labelJabatan(
  jabatan: JabatanAnggota,
  komisi: NomorKomisi | null = null,
): string {
  switch (jabatan) {
    case "ketua":
      return "Ketua";
    case "sekretaris":
      return "Sekretaris";
    case "bendahara":
      return "Bendahara";
    case "ketua_komisi":
      return komisi ? `Ketua ${labelKomisi(komisi)}` : "Ketua Komisi";
    case "anggota_komisi":
      return komisi ? `Anggota ${labelKomisi(komisi)}` : "Anggota Komisi";
  }
}
