// TODO: Nama resmi dan bidang tiap komisi menyusul; ganti isi file ini saja saat sudah ditetapkan.

import type { NomorKomisi } from "@/lib/tipe";

export const URUTAN_NOMOR_KOMISI: readonly NomorKomisi[] = [1, 2, 3, 4];

export const NAMA_KOMISI: Record<NomorKomisi, string> = {
  1: "Komisi I",
  2: "Komisi II",
  3: "Komisi III",
  4: "Komisi IV",
};

export function namaKomisi(nomor: NomorKomisi): string {
  return NAMA_KOMISI[nomor];
}
