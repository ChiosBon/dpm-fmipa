import type {
  JabatanAnggota,
  JenisProdukHukum,
  NomorKomisi,
} from "@/lib/tipe";

const ANGKA_ROMAWI_KOMISI: Record<NomorKomisi, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
};

export const DAFTAR_JENIS_PRODUK_HUKUM: readonly {
  nilai: JenisProdukHukum;
  label: string;
}[] = [
  { nilai: "peraturan", label: "Peraturan" },
  { nilai: "undang_undang", label: "Undang-Undang" },
  { nilai: "ketetapan", label: "Ketetapan" },
  { nilai: "keputusan", label: "Keputusan" },
];

const PETA_LABEL_JENIS: Record<JenisProdukHukum, string> = Object.fromEntries(
  DAFTAR_JENIS_PRODUK_HUKUM.map((item) => [item.nilai, item.label]),
) as Record<JenisProdukHukum, string>;

export function labelKomisi(komisi: NomorKomisi): string {
  return `Komisi ${ANGKA_ROMAWI_KOMISI[komisi]}`;
}

export function labelJenis(jenis: JenisProdukHukum): string {
  return PETA_LABEL_JENIS[jenis];
}

export function adalahJenisProdukHukum(
  nilai: string,
): nilai is JenisProdukHukum {
  return Object.prototype.hasOwnProperty.call(PETA_LABEL_JENIS, nilai);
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
