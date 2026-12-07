import { cacheLife, cacheTag } from "next/cache";
import { adalahJenisProdukHukum } from "@/lib/label";
import { bersihkanKataKunci, PANJANG_MAKS_PENCARIAN } from "@/lib/pencarian";
import { buatKlienSupabasePublik } from "@/lib/supabase/publik";
import type { JenisProdukHukum, ProdukHukum } from "@/lib/tipe";

export { bersihkanKataKunci, PANJANG_MAKS_PENCARIAN };

export const TAG_CACHE_PRODUK_HUKUM = "produk-hukum";

const KOLOM_PRODUK_HUKUM =
  "id, judul, nomor, jenis, tahun, file_url, dibuat_pada";

export const BATAS_PRODUK_HUKUM = 100;
const TAHUN_MIN = 1900;
const TAHUN_MAKS = 2100;

export interface FilterProdukHukum {
  q?: string | null;
  jenis?: string | null;
  tahun?: string | number | null;
}

export interface HasilProdukHukum {
  item: ProdukHukum[];
  total: number;
}

export function validasiJenisProdukHukum(
  mentah?: string | null,
): JenisProdukHukum | undefined {
  const bersih = mentah?.trim();
  if (!bersih || !adalahJenisProdukHukum(bersih)) {
    return undefined;
  }
  return bersih;
}

export function validasiTahunProdukHukum(
  mentah?: string | number | null,
): number | undefined {
  if (typeof mentah === "number") {
    return Number.isInteger(mentah) &&
      mentah >= TAHUN_MIN &&
      mentah <= TAHUN_MAKS
      ? mentah
      : undefined;
  }

  const bersih = mentah?.trim();
  if (!bersih || !/^\d{4}$/.test(bersih)) {
    return undefined;
  }

  const angka = Number.parseInt(bersih, 10);
  return angka >= TAHUN_MIN && angka <= TAHUN_MAKS ? angka : undefined;
}

async function ambilProdukHukumTanpaKataKunci(
  jenisValid?: JenisProdukHukum,
  tahunValid?: number,
): Promise<HasilProdukHukum> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_PRODUK_HUKUM);

  const supabase = buatKlienSupabasePublik();

  let query = supabase
    .from("produk_hukum")
    .select(KOLOM_PRODUK_HUKUM, { count: "exact" });

  if (jenisValid) {
    query = query.eq("jenis", jenisValid);
  }

  if (tahunValid !== undefined) {
    query = query.eq("tahun", tahunValid);
  }

  const { data, count, error } = await query
    .order("tahun", { ascending: false })
    .order("dibuat_pada", { ascending: false })
    .limit(BATAS_PRODUK_HUKUM);

  if (error) {
    throw new Error(`Gagal mengambil data produk hukum: ${error.message}`, {
      cause: error,
    });
  }

  const item = (data ?? []) as ProdukHukum[];
  return {
    item,
    total: count ?? item.length,
  };
}

async function ambilProdukHukumDenganKataKunci(
  qBersih: string,
  jenisValid?: JenisProdukHukum,
  tahunValid?: number,
): Promise<HasilProdukHukum> {
  const supabase = buatKlienSupabasePublik();
  const pola = `%${qBersih}%`;

  let query = supabase
    .from("produk_hukum")
    .select(KOLOM_PRODUK_HUKUM, { count: "exact" })
    .or(`judul.ilike.${pola},nomor.ilike.${pola}`);

  if (jenisValid) {
    query = query.eq("jenis", jenisValid);
  }

  if (tahunValid !== undefined) {
    query = query.eq("tahun", tahunValid);
  }

  const { data, count, error } = await query
    .order("tahun", { ascending: false })
    .order("dibuat_pada", { ascending: false })
    .limit(BATAS_PRODUK_HUKUM);

  if (error) {
    throw new Error(`Gagal mengambil data produk hukum: ${error.message}`, {
      cause: error,
    });
  }

  const item = (data ?? []) as ProdukHukum[];
  return {
    item,
    total: count ?? item.length,
  };
}

export async function ambilProdukHukum(
  filter: FilterProdukHukum = {},
): Promise<HasilProdukHukum> {
  const qBersih = bersihkanKataKunci(filter.q);
  const jenisValid = validasiJenisProdukHukum(filter.jenis);
  const tahunValid = validasiTahunProdukHukum(filter.tahun);

  if (qBersih) {
    return ambilProdukHukumDenganKataKunci(qBersih, jenisValid, tahunValid);
  }

  return ambilProdukHukumTanpaKataKunci(jenisValid, tahunValid);
}

export async function ambilTahunProdukHukum(): Promise<number[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_PRODUK_HUKUM);

  const supabase = buatKlienSupabasePublik();

  const { data, error } = await supabase
    .from("produk_hukum")
    .select("tahun")
    .order("tahun", { ascending: false });

  if (error) {
    throw new Error(
      `Gagal mengambil daftar tahun produk hukum: ${error.message}`,
      {
        cause: error,
      },
    );
  }

  const tahunUnik = new Set<number>();
  for (const baris of data ?? []) {
    const valid = validasiTahunProdukHukum(baris.tahun);
    if (valid !== undefined) {
      tahunUnik.add(valid);
    }
  }

  return Array.from(tahunUnik).sort((a, b) => b - a);
}
