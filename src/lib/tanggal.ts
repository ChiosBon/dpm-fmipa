const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

const POLA_TANGGAL_ISO = /^(\d{4})-(\d{2})-(\d{2})(?:$|T|\s)/;

export interface TanggalTerformat {
  teks: string;
  dateTime: string;
}

export function formatTanggal(tanggal: string): TanggalTerformat {
  const bersih = tanggal.trim();
  const cocok = POLA_TANGGAL_ISO.exec(bersih);

  if (!cocok) {
    return { teks: bersih, dateTime: bersih };
  }

  const [, tahunTeks, bulanTeks, hariTeks] = cocok;
  const tahun = Number(tahunTeks);
  const bulan = Number(bulanTeks);
  const hari = Number(hariTeks);

  // Validasi komponen tanggal memakai UTC agar tidak pernah bergeser oleh zona waktu lokal.
  const cek = new Date(Date.UTC(tahun, bulan - 1, hari));
  const valid =
    cek.getUTCFullYear() === tahun &&
    cek.getUTCMonth() === bulan - 1 &&
    cek.getUTCDate() === hari;

  if (!valid) {
    return { teks: bersih, dateTime: bersih };
  }

  return {
    teks: `${hari} ${NAMA_BULAN[bulan - 1]} ${tahun}`,
    dateTime: `${tahunTeks}-${bulanTeks}-${hariTeks}`,
  };
}
