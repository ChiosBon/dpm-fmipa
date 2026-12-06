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

const FORMATTER_TANGGAL_WIB = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function tanggalHariIniWib(sekarang: Date = new Date()): string {
  const bagian = FORMATTER_TANGGAL_WIB.formatToParts(sekarang);
  const tahun = bagian.find((item) => item.type === "year")?.value ?? "";
  const bulan = bagian.find((item) => item.type === "month")?.value ?? "";
  const hari = bagian.find((item) => item.type === "day")?.value ?? "";

  return `${tahun}-${bulan}-${hari}`;
}
