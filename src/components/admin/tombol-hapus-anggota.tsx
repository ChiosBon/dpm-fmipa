"use client";

import type { StatusHapusAnggota } from "@/app/admin/(panel)/anggota/actions";
import { TombolHapusDialog } from "@/components/admin/tombol-hapus-dialog";

export interface TombolHapusAnggotaProps {
  id: string;
  nama: string;
  aksi: (
    state: StatusHapusAnggota,
    formData: FormData,
  ) => Promise<StatusHapusAnggota>;
}

export function TombolHapusAnggota({
  id,
  nama,
  aksi,
}: TombolHapusAnggotaProps) {
  return (
    <TombolHapusDialog
      labelPemicu={`Hapus anggota: ${nama}`}
      judulDialog="Hapus anggota?"
      namaItem={nama}
      deskripsiDialog="Anggota dan fotonya akan dihapus permanen dan tidak bisa dikembalikan."
      dataIdAtribut={{ "data-anggota-id": id }}
      aksi={aksi}
    />
  );
}
