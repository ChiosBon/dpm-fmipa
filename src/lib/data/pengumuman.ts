import { cacheLife, cacheTag } from "next/cache";
import { buatKlienSupabasePublik } from "@/lib/supabase/publik";
import type { Pengumuman } from "@/lib/tipe";

export const TAG_CACHE_PENGUMUMAN = "pengumuman";

const KOLOM_PENGUMUMAN =
  "id, judul, slug, isi, gambar_url, tanggal, dibuat_pada, diperbarui_pada";

export interface HasilPengumumanHalaman {
  item: Pengumuman[];
  total: number;
  halaman: number;
}

export async function ambilPengumumanTerbaru(
  jumlah: number,
): Promise<Pengumuman[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_PENGUMUMAN);

  if (!Number.isFinite(jumlah) || jumlah < 1) {
    return [];
  }

  const batas = Math.floor(jumlah);
  const supabase = buatKlienSupabasePublik();

  const { data, error } = await supabase
    .from("pengumuman")
    .select(KOLOM_PENGUMUMAN)
    .order("tanggal", { ascending: false })
    .order("dibuat_pada", { ascending: false })
    .limit(batas);

  if (error) {
    throw new Error(`Gagal mengambil pengumuman terbaru: ${error.message}`, {
      cause: error,
    });
  }

  return (data ?? []) as Pengumuman[];
}

export async function ambilPengumumanHalaman(
  halaman: number,
  perHalaman: number,
): Promise<HasilPengumumanHalaman> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_PENGUMUMAN);

  const batas =
    Number.isFinite(perHalaman) && perHalaman >= 1
      ? Math.floor(perHalaman)
      : 9;
  const nomorHalaman =
    Number.isInteger(halaman) && halaman >= 1 ? halaman : 1;

  const supabase = buatKlienSupabasePublik();
  const awal = (nomorHalaman - 1) * batas;
  const akhir = awal + batas - 1;

  const { data, count, error } = await supabase
    .from("pengumuman")
    .select(KOLOM_PENGUMUMAN, { count: "exact" })
    .order("tanggal", { ascending: false })
    .order("dibuat_pada", { ascending: false })
    .range(awal, akhir);

  // PostgREST mengembalikan PGRST103 jika rentang halaman melewati jumlah baris.
  const diLuarJangkauan =
    nomorHalaman > 1 &&
    (error?.code === "PGRST103" ||
      (!error &&
        typeof count === "number" &&
        (count === 0 || nomorHalaman > Math.ceil(count / batas))));

  if (diLuarJangkauan) {
    const ulang = await supabase
      .from("pengumuman")
      .select(KOLOM_PENGUMUMAN, { count: "exact" })
      .order("tanggal", { ascending: false })
      .order("dibuat_pada", { ascending: false })
      .range(0, batas - 1);

    if (ulang.error) {
      throw new Error(
        `Gagal mengambil daftar pengumuman: ${ulang.error.message}`,
        { cause: ulang.error },
      );
    }

    return {
      item: (ulang.data ?? []) as Pengumuman[],
      total: ulang.count ?? 0,
      halaman: 1,
    };
  }

  if (error) {
    throw new Error(`Gagal mengambil daftar pengumuman: ${error.message}`, {
      cause: error,
    });
  }

  return {
    item: (data ?? []) as Pengumuman[],
    total: count ?? 0,
    halaman: nomorHalaman,
  };
}

export async function ambilPengumumanBySlug(
  slug: string,
): Promise<Pengumuman | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_PENGUMUMAN);

  const slugBersih = slug.trim();
  if (!slugBersih) {
    return null;
  }

  const supabase = buatKlienSupabasePublik();

  const { data, error } = await supabase
    .from("pengumuman")
    .select(KOLOM_PENGUMUMAN)
    .eq("slug", slugBersih)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail pengumuman: ${error.message}`, {
      cause: error,
    });
  }

  return (data as Pengumuman | null) ?? null;
}

export interface EntriSitemapPengumuman {
  slug: string;
  tanggal: string;
  diperbarui_pada: string | null;
}

const BATAS_SITEMAP_PENGUMUMAN = 1000;

export async function ambilEntriSitemapPengumuman(): Promise<
  EntriSitemapPengumuman[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_PENGUMUMAN);

  const supabase = buatKlienSupabasePublik();

  const { data, error } = await supabase
    .from("pengumuman")
    .select("slug, tanggal, diperbarui_pada")
    .order("tanggal", { ascending: false })
    .order("dibuat_pada", { ascending: false })
    .limit(BATAS_SITEMAP_PENGUMUMAN);

  if (error) {
    throw new Error(`Gagal mengambil entri sitemap pengumuman: ${error.message}`, {
      cause: error,
    });
  }

  return (data ?? []) as EntriSitemapPengumuman[];
}
