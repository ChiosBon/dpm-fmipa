"use client";

import type { StatusHapusProdukHukum } from "@/app/admin/(panel)/produk-hukum/actions";
import { TombolHapusDialog } from "@/components/admin/tombol-hapus-dialog";

export interface TombolHapusProdukHukumProps {
  id: string;
  judul: string;
  aksi: (
    state: StatusHapusProdukHukum,
    formData: FormData,
  ) => Promise<StatusHapusProdukHukum>;
}

export function TombolHapusProdukHukum({
  id,
  judul,
  aksi,
}: TombolHapusProdukHukumProps) {
  return (
    <TombolHapusDialog
      labelPemicu={`Hapus produk hukum: ${judul}`}
      judulDialog="Hapus produk hukum?"
      namaItem={judul}
      deskripsiDialog="Produk hukum akan dihapus permanen dan berkas PDF-nya ikut dihapus bila tidak dipakai dokumen lain. Tindakan ini tidak bisa dikembalikan."
      dataIdAtribut={{ "data-produk-hukum-id": id }}
      aksi={aksi}
    />
  );
}
