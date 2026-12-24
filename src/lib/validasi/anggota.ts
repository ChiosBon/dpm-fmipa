import { z } from "zod";
import { validasiPathFotoBaru } from "@/lib/gambar-unggah";
import type { JabatanAnggota, NomorKomisi } from "@/lib/tipe";
import { skemaUuid } from "@/lib/validasi/pengumuman";
export { skemaUuid };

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

export const skemaNomorKomisi = z
  .unknown()
  .transform((nilai, ctx): NomorKomisi => {
    const hasil = parseKomisiMentah(nilai);
    if (hasil === null || hasil === KOMISI_TIDAK_VALID) {
      ctx.addIssue({
        code: "custom",
        message: "Komisi harus dipilih antara Komisi I sampai Komisi IV.",
      });
      return z.NEVER;
    }
    return hasil;
  });

export const skemaItemUbahKomisi = z.object({
  kunciLokal: z
    .string({ error: "Kunci baris anggota tidak valid." })
    .trim()
    .min(1, "Kunci baris anggota wajib diisi.")
    .max(64, "Kunci baris anggota terlalu panjang."),
  id: skemaUuid.nullable(),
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
  peran: z.enum(["ketua_komisi", "anggota_komisi"], {
    error: "Pilih peran komisi yang valid.",
  }),
  komisiTujuan: z.union(
    [z.literal(1), z.literal(2), z.literal(3), z.literal(4)],
    {
      error: "Komisi tujuan harus antara Komisi I sampai Komisi IV.",
    },
  ),
  fotoBaruPath: z
    .string()
    .trim()
    .nullable()
    .optional()
    .default(null)
    .refine(
      (nilai) => nilai === null || validasiPathFotoBaru(nilai) !== null,
      {
        message: "Path foto unggahan tidak valid.",
      },
    ),
  hapusFoto: z.boolean().optional().default(false),
});

export const skemaUbahKomisi = z
  .object({
    anggota: z
      .array(skemaItemUbahKomisi)
      .max(100, "Maksimal 100 anggota dalam satu kali simpan."),
    idDihapus: z
      .array(skemaUuid)
      .max(100, "Maksimal 100 anggota dihapus dalam satu kali simpan."),
  })
  .superRefine((data, ctx) => {
    const idTerlihat = new Set<string>();
    const pathFotoTerlihat = new Set<string>();
    const setDihapus = new Set(data.idDihapus);

    for (let indeks = 0; indeks < data.anggota.length; indeks += 1) {
      const item = data.anggota[indeks];

      if (item.id !== null) {
        if (idTerlihat.has(item.id)) {
          ctx.addIssue({
            code: "custom",
            path: ["anggota", indeks, "id"],
            message: "Terdapat data anggota ganda dalam daftar.",
          });
        } else {
          idTerlihat.add(item.id);
        }

        if (setDihapus.has(item.id)) {
          ctx.addIssue({
            code: "custom",
            path: ["anggota", indeks, "id"],
            message: "Anggota tidak dapat disimpan sekaligus dihapus.",
          });
        }
      }

      if (item.fotoBaruPath !== null) {
        if (pathFotoTerlihat.has(item.fotoBaruPath)) {
          ctx.addIssue({
            code: "custom",
            path: ["anggota", indeks, "fotoBaruPath"],
            message: "Berkas foto yang sama dipakai lebih dari satu baris.",
          });
        } else {
          pathFotoTerlihat.add(item.fotoBaruPath);
        }
      }
    }
  });

export type InputItemUbahKomisi = z.output<typeof skemaItemUbahKomisi>;
export type InputUbahKomisiValid = z.output<typeof skemaUbahKomisi>;
