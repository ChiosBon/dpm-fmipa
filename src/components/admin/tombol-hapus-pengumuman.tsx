"use client";

import type { StatusHapusPengumuman } from "@/app/admin/(panel)/pengumuman/actions";
import { TombolHapusDialog } from "@/components/admin/tombol-hapus-dialog";

export interface TombolHapusPengumumanProps {
  id: string;
  judul: string;
  aksi: (
    state: StatusHapusPengumuman,
    formData: FormData,
  ) => Promise<StatusHapusPengumuman>;
}

export function TombolHapusPengumuman({
  id,
  judul,
  aksi,
}: TombolHapusPengumumanProps) {
  return (
    <TombolHapusDialog
      labelPemicu={`Hapus pengumuman: ${judul}`}
      judulDialog="Hapus pengumuman?"
      namaItem={judul}
      deskripsiDialog="Pengumuman dan gambarnya akan dihapus permanen dan tidak bisa dikembalikan."
      dataIdAtribut={{ "data-pengumuman-id": id }}
      aksi={aksi}
    />
  );
}
