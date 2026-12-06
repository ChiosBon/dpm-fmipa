import { z } from "zod";
import { bersihkanHtml } from "@/lib/html-aman";

export const PANJANG_MIN_JUDUL = 3;
export const PANJANG_MAKS_JUDUL = 200;
export const TAHUN_MIN_PENGUMUMAN = 2000;
export const TAHUN_MAKS_PENGUMUMAN = 2100;
export const PANJANG_MAKS_ISI_MENTAH = 50_000;

const POLA_TANGGAL_KETAT = /^(\d{4})-(\d{2})-(\d{2})$/;
const POLA_ENTITAS_SPASI = /&(?:nbsp|#160|#x0*a0);/gi;

export const skemaUuid = z.uuid("ID pengumuman tidak valid.");

export function adalahTanggalPengumumanValid(nilai: string): boolean {
  const cocok = POLA_TANGGAL_KETAT.exec(nilai);
  if (!cocok) {
    return false;
  }

  const tahun = Number(cocok[1]);
  const bulan = Number(cocok[2]);
  const hari = Number(cocok[3]);

  if (tahun < TAHUN_MIN_PENGUMUMAN || tahun > TAHUN_MAKS_PENGUMUMAN) {
    return false;
  }

  const cek = new Date(Date.UTC(tahun, bulan - 1, hari));
  return (
    cek.getUTCFullYear() === tahun &&
    cek.getUTCMonth() === bulan - 1 &&
    cek.getUTCDate() === hari
  );
}

function adaTeksBermakna(htmlBersih: string): boolean {
  const teks = htmlBersih
    .replace(/<[^>]*>/g, " ")
    .replace(POLA_ENTITAS_SPASI, " ")
    .replace(/\s+/g, "")
    .trim();

  return teks.length > 0;
}

export const skemaPengumuman = z.object({
  judul: z
    .string()
    .trim()
    .min(1, "Judul wajib diisi.")
    .min(PANJANG_MIN_JUDUL, `Judul minimal ${PANJANG_MIN_JUDUL} karakter.`)
    .max(PANJANG_MAKS_JUDUL, `Judul maksimal ${PANJANG_MAKS_JUDUL} karakter.`),
  tanggal: z
    .string()
    .trim()
    .min(1, "Tanggal wajib diisi.")
    .regex(POLA_TANGGAL_KETAT, "Format tanggal tidak valid.")
    .refine(
      adalahTanggalPengumumanValid,
      `Tanggal tidak valid atau di luar rentang ${TAHUN_MIN_PENGUMUMAN} sampai ${TAHUN_MAKS_PENGUMUMAN}.`,
    ),
  isi: z
    .string()
    .max(
      PANJANG_MAKS_ISI_MENTAH,
      "Isi pengumuman maksimal 50.000 karakter.",
    )
    .transform((htmlMentah) => bersihkanHtml(htmlMentah))
    .refine(adaTeksBermakna, "Isi pengumuman wajib diisi."),
});

export type InputPengumumanValid = z.output<typeof skemaPengumuman>;
