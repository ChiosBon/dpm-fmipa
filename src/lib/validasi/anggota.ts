import { z } from "zod";
import type { JabatanAnggota, NomorKomisi } from "@/lib/tipe";
export { skemaUuid } from "@/lib/validasi/pengumuman";

export const PANJANG_MIN_NAMA = 2;
export const PANJANG_MAKS_NAMA = 100;

export const DAFTAR_JABATAN_ANGGOTA: readonly JabatanAnggota[] = [
  "ketua",
  "sekretaris",
  "bendahara",
  "ketua_komisi",
  "anggota_komisi",
];

export const skemaArahGeser = z.enum(["naik", "turun"]);

export function jabatanMembutuhkanKomisi(jabatan: JabatanAnggota): boolean {
  return jabatan === "ketua_komisi" || jabatan === "anggota_komisi";
}

export function jabatanPosisiTunggal(jabatan: JabatanAnggota): boolean {
  return jabatan !== "anggota_komisi";
}

const KOMISI_TIDAK_VALID = Symbol("komisi_tidak_valid");

function parseKomisiMentah(
  nilai: unknown,
): NomorKomisi | null | typeof KOMISI_TIDAK_VALID {
  if (nilai === null || nilai === undefined) {
    return null;
  }

  if (typeof nilai === "string") {
    const bersih = nilai.trim();
    if (bersih === "") {
      return null;
    }
    if (/^[1-4]$/.test(bersih)) {
      return Number(bersih) as NomorKomisi;
    }
    return KOMISI_TIDAK_VALID;
  }

  if (typeof nilai === "number") {
    if (Number.isInteger(nilai) && nilai >= 1 && nilai <= 4) {
      return nilai as NomorKomisi;
    }
    return KOMISI_TIDAK_VALID;
  }

  return KOMISI_TIDAK_VALID;
}

const skemaJabatan = z.enum(
  ["ketua", "sekretaris", "bendahara", "ketua_komisi", "anggota_komisi"],
  {
    error: "Pilih jabatan anggota yang valid.",
  },
);

const skemaKomisiField = z
  .unknown()
  .optional()
  .transform((nilai, ctx): NomorKomisi | null => {
    const hasil = parseKomisiMentah(nilai);
    if (hasil === KOMISI_TIDAK_VALID) {
      ctx.addIssue({
        code: "custom",
        message: "Komisi harus dipilih antara Komisi I sampai Komisi IV.",
      });
      return z.NEVER;
    }
    return hasil;
  });

export const skemaAnggota = z
  .object({
    nama: z
      .string({ error: "Nama anggota wajib diisi." })
      .trim()
      .min(1, "Nama anggota wajib diisi.")
      .min(
        PANJANG_MIN_NAMA,
        `Nama anggota minimal ${PANJANG_MIN_NAMA} karakter.`,
      )
      .max(
        PANJANG_MAKS_NAMA,
        `Nama anggota maksimal ${PANJANG_MAKS_NAMA} karakter.`,
      ),
    jabatan: skemaJabatan,
    komisi: skemaKomisiField,
  })
  .superRefine((data, ctx) => {
    if (jabatanMembutuhkanKomisi(data.jabatan)) {
      if (data.komisi === null) {
        ctx.addIssue({
          code: "custom",
          path: ["komisi"],
          message: "Komisi wajib dipilih untuk jabatan ini.",
        });
      }
      return;
    }

    if (data.komisi !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["komisi"],
        message: "Jabatan pimpinan tidak memiliki komisi.",
      });
    }
  });

export type InputAnggotaValid = z.output<typeof skemaAnggota>;
