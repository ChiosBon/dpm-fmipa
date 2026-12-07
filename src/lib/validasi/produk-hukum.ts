import { z } from "zod";
import { validasiPathBerkasBaru } from "@/lib/dokumen-unggah";
import type { JenisProdukHukum } from "@/lib/tipe";
export { skemaUuid } from "@/lib/validasi/pengumuman";

export const PANJANG_MIN_JUDUL_PRODUK = 3;
export const PANJANG_MAKS_JUDUL_PRODUK = 300;
export const PANJANG_MIN_NOMOR_PRODUK = 1;
export const PANJANG_MAKS_NOMOR_PRODUK = 100;
export const TAHUN_MIN_PRODUK = 1900;
export const TAHUN_MAKS_PRODUK = 2100;

export const DAFTAR_NILAI_JENIS_PRODUK: readonly JenisProdukHukum[] = [
  "peraturan",
  "undang_undang",
  "ketetapan",
  "keputusan",
];

const skemaJenis = z.enum(
  ["peraturan", "undang_undang", "ketetapan", "keputusan"],
  {
    error: "Pilih jenis produk hukum yang valid.",
  },
);

const skemaTahun = z
  .unknown()
  .transform((nilai, ctx): number => {
    if (nilai === null || nilai === undefined) {
      ctx.addIssue({
        code: "custom",
        message: "Tahun wajib diisi.",
      });
      return z.NEVER;
    }

    if (typeof nilai === "number") {
      if (
        Number.isInteger(nilai) &&
        nilai >= TAHUN_MIN_PRODUK &&
        nilai <= TAHUN_MAKS_PRODUK
      ) {
        return nilai;
      }

      ctx.addIssue({
        code: "custom",
        message: `Tahun harus bilangan bulat antara ${TAHUN_MIN_PRODUK} sampai ${TAHUN_MAKS_PRODUK}.`,
      });
      return z.NEVER;
    }

    if (typeof nilai === "string") {
      const bersih = nilai.trim();
      if (!bersih) {
        ctx.addIssue({
          code: "custom",
          message: "Tahun wajib diisi.",
        });
        return z.NEVER;
      }

      if (!/^\d{4}$/.test(bersih)) {
        ctx.addIssue({
          code: "custom",
          message: `Tahun harus bilangan bulat antara ${TAHUN_MIN_PRODUK} sampai ${TAHUN_MAKS_PRODUK}.`,
        });
        return z.NEVER;
      }

      const angka = Number.parseInt(bersih, 10);
      if (angka < TAHUN_MIN_PRODUK || angka > TAHUN_MAKS_PRODUK) {
        ctx.addIssue({
          code: "custom",
          message: `Tahun harus bilangan bulat antara ${TAHUN_MIN_PRODUK} sampai ${TAHUN_MAKS_PRODUK}.`,
        });
        return z.NEVER;
      }

      return angka;
    }

    ctx.addIssue({
      code: "custom",
      message: `Tahun harus bilangan bulat antara ${TAHUN_MIN_PRODUK} sampai ${TAHUN_MAKS_PRODUK}.`,
    });
    return z.NEVER;
  });

const skemaBerkasPath = z
  .unknown()
  .optional()
  .transform((nilai, ctx): string | null => {
    if (nilai === null || nilai === undefined || nilai === "") {
      return null;
    }

    if (typeof nilai !== "string") {
      ctx.addIssue({
        code: "custom",
        message: "Path berkas PDF tidak valid. Unggah ulang berkasnya.",
      });
      return z.NEVER;
    }

    const pathValid = validasiPathBerkasBaru(nilai);
    if (!pathValid) {
      ctx.addIssue({
        code: "custom",
        message: "Path berkas PDF tidak valid. Unggah ulang berkasnya.",
      });
      return z.NEVER;
    }

    return pathValid;
  });

export const skemaProdukHukum = z.object({
  judul: z
    .string({ error: "Judul produk hukum wajib diisi." })
    .trim()
    .min(1, "Judul produk hukum wajib diisi.")
    .min(
      PANJANG_MIN_JUDUL_PRODUK,
      `Judul produk hukum minimal ${PANJANG_MIN_JUDUL_PRODUK} karakter.`,
    )
    .max(
      PANJANG_MAKS_JUDUL_PRODUK,
      `Judul produk hukum maksimal ${PANJANG_MAKS_JUDUL_PRODUK} karakter.`,
    ),
  nomor: z
    .string({ error: "Nomor dokumen wajib diisi." })
    .trim()
    .min(PANJANG_MIN_NOMOR_PRODUK, "Nomor dokumen wajib diisi.")
    .max(
      PANJANG_MAKS_NOMOR_PRODUK,
      `Nomor dokumen maksimal ${PANJANG_MAKS_NOMOR_PRODUK} karakter.`,
    ),
  jenis: skemaJenis,
  tahun: skemaTahun,
  berkasPath: skemaBerkasPath,
});

export type InputProdukHukumValid = z.output<typeof skemaProdukHukum>;
