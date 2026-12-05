import { adalahJenisProdukHukum } from "@/lib/label";
import { buatKlienSupabasePublik } from "@/lib/supabase/publik";
import type { JenisProdukHukum, ProdukHukum } from "@/lib/tipe";

const KOLOM_PRODUK_HUKUM =
  "id, judul, nomor, jenis, tahun, file_url, dibuat_pada";

export const BATAS_PRODUK_HUKUM = 100;
export const PANJANG_MAKS_PENCARIAN = 100;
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

export function bersihkanKataKunci(mentah?: string | null): string {
  if (!mentah) {
    return "";
  }

  // Buang karakter sintaks PostgREST dan wildcard LIKE sebelum masuk filter .or().
  return mentah
    .replace(/[\x00-\x1f\x7f,()%_*\\"']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, PANJANG_MAKS_PENCARIAN)
    .trim();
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

export async function ambilProdukHukum(
  filter: FilterProdukHukum = {},
): Promise<HasilProdukHukum> {
  const supabase = buatKlienSupabasePublik();
  const qBersih = bersihkanKataKunci(filter.q);
  const jenisValid = validasiJenisProdukHukum(filter.jenis);
  const tahunValid = validasiTahunProdukHukum(filter.tahun);

  let query = supabase
    .from("produk_hukum")
    .select(KOLOM_PRODUK_HUKUM, { count: "exact" });

  if (qBersih) {
    const pola = `%${qBersih}%`;
    query = query.or(`judul.ilike.${pola},nomor.ilike.${pola}`);
  }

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

export async function ambilTahunProdukHukum(): Promise<number[]> {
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
