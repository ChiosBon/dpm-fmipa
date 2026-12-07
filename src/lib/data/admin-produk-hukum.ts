import { bersihkanKataKunci } from "@/lib/pencarian";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import type { ProdukHukum } from "@/lib/tipe";

const KOLOM_PRODUK_HUKUM_ADMIN =
  "id, judul, nomor, jenis, tahun, file_url, dibuat_pada";

export const PER_HALAMAN_ADMIN_PRODUK_HUKUM = 20;

type KlienSupabaseServer = Awaited<ReturnType<typeof buatKlienSupabaseServer>>;

export interface ParameterDaftarProdukHukumAdmin {
  q?: string | null;
  halaman?: number;
}

export interface HasilDaftarProdukHukumAdmin {
  item: ProdukHukum[];
  total: number;
  halaman: number;
}

function buatQueryProdukHukumAdmin(
  supabase: KlienSupabaseServer,
  qBersih: string,
) {
  let query = supabase
    .from("produk_hukum")
    .select(KOLOM_PRODUK_HUKUM_ADMIN, { count: "exact" });

  if (qBersih) {
    const pola = `%${qBersih}%`;
    query = query.or(`judul.ilike.${pola},nomor.ilike.${pola}`);
  }

  return query
    .order("tahun", { ascending: false })
    .order("dibuat_pada", { ascending: false });
}

export async function ambilDaftarProdukHukumAdmin(
  parameter: ParameterDaftarProdukHukumAdmin = {},
): Promise<HasilDaftarProdukHukumAdmin> {
  const qBersih = bersihkanKataKunci(parameter.q);
  const nomorHalaman =
    typeof parameter.halaman === "number" &&
    Number.isInteger(parameter.halaman) &&
    parameter.halaman >= 1
      ? parameter.halaman
      : 1;

  const supabase = await buatKlienSupabaseServer();
  const awal = (nomorHalaman - 1) * PER_HALAMAN_ADMIN_PRODUK_HUKUM;
  const akhir = awal + PER_HALAMAN_ADMIN_PRODUK_HUKUM - 1;

  const { data, count, error } = await buatQueryProdukHukumAdmin(
    supabase,
    qBersih,
  ).range(awal, akhir);

  // PostgREST mengembalikan PGRST103 jika rentang halaman melewati jumlah baris.
  const diLuarJangkauan =
    nomorHalaman > 1 &&
    (error?.code === "PGRST103" ||
      (!error &&
        typeof count === "number" &&
        (count === 0 ||
          nomorHalaman > Math.ceil(count / PER_HALAMAN_ADMIN_PRODUK_HUKUM))));

  if (diLuarJangkauan) {
    const ulang = await buatQueryProdukHukumAdmin(supabase, qBersih).range(
      0,
      PER_HALAMAN_ADMIN_PRODUK_HUKUM - 1,
    );

    if (ulang.error) {
      throw new Error(
        `Gagal mengambil daftar produk hukum admin: ${ulang.error.message}`,
        { cause: ulang.error },
      );
    }

    return {
      item: (ulang.data ?? []) as ProdukHukum[],
      total: ulang.count ?? 0,
      halaman: 1,
    };
  }

  if (error) {
    throw new Error(
      `Gagal mengambil daftar produk hukum admin: ${error.message}`,
      { cause: error },
    );
  }

  return {
    item: (data ?? []) as ProdukHukum[],
    total: count ?? 0,
    halaman: nomorHalaman,
  };
}

export async function ambilProdukHukumAdminById(
  id: string,
): Promise<ProdukHukum | null> {
  const supabase = await buatKlienSupabaseServer();

  const { data, error } = await supabase
    .from("produk_hukum")
    .select(KOLOM_PRODUK_HUKUM_ADMIN)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(
      `Gagal mengambil detail produk hukum admin: ${error.message}`,
      { cause: error },
    );
  }

  return (data as ProdukHukum | null) ?? null;
}

export async function jumlahBarisPemakaiBerkas(
  fileUrl: string,
  kecualiId?: string,
  klien?: KlienSupabaseServer,
): Promise<number> {
  const supabase = klien ?? (await buatKlienSupabaseServer());

  let query = supabase
    .from("produk_hukum")
    .select("id", { count: "exact", head: true })
    .eq("file_url", fileUrl);

  if (kecualiId) {
    query = query.neq("id", kecualiId);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(`Gagal memeriksa pemakaian berkas PDF: ${error.message}`, {
      cause: error,
    });
  }

  return count ?? 0;
}
