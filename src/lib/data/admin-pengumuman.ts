import { bersihkanKataKunci } from "@/lib/pencarian";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import type { Pengumuman } from "@/lib/tipe";

const KOLOM_PENGUMUMAN_ADMIN =
  "id, judul, slug, tanggal, gambar_url, dibuat_pada, diperbarui_pada";

export const PER_HALAMAN_ADMIN_PENGUMUMAN = 20;

export type PengumumanAdminItem = Omit<Pengumuman, "isi">;

export interface ParameterDaftarPengumumanAdmin {
  q?: string | null;
  halaman?: number;
}

export interface HasilDaftarPengumumanAdmin {
  item: PengumumanAdminItem[];
  total: number;
  halaman: number;
}

function buatQueryPengumumanAdmin(
  supabase: Awaited<ReturnType<typeof buatKlienSupabaseServer>>,
  qBersih: string,
) {
  let query = supabase
    .from("pengumuman")
    .select(KOLOM_PENGUMUMAN_ADMIN, { count: "exact" });

  if (qBersih) {
    query = query.ilike("judul", `%${qBersih}%`);
  }

  return query
    .order("tanggal", { ascending: false })
    .order("dibuat_pada", { ascending: false });
}

export async function ambilDaftarPengumumanAdmin(
  parameter: ParameterDaftarPengumumanAdmin = {},
): Promise<HasilDaftarPengumumanAdmin> {
  const qBersih = bersihkanKataKunci(parameter.q);
  const nomorHalaman =
    typeof parameter.halaman === "number" &&
    Number.isInteger(parameter.halaman) &&
    parameter.halaman >= 1
      ? parameter.halaman
      : 1;

  const supabase = await buatKlienSupabaseServer();
  const awal = (nomorHalaman - 1) * PER_HALAMAN_ADMIN_PENGUMUMAN;
  const akhir = awal + PER_HALAMAN_ADMIN_PENGUMUMAN - 1;

  const { data, count, error } = await buatQueryPengumumanAdmin(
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
          nomorHalaman > Math.ceil(count / PER_HALAMAN_ADMIN_PENGUMUMAN))));

  if (diLuarJangkauan) {
    const ulang = await buatQueryPengumumanAdmin(supabase, qBersih).range(
      0,
      PER_HALAMAN_ADMIN_PENGUMUMAN - 1,
    );

    if (ulang.error) {
      throw new Error(
        `Gagal mengambil daftar pengumuman admin: ${ulang.error.message}`,
        { cause: ulang.error },
      );
    }

    return {
      item: (ulang.data ?? []) as PengumumanAdminItem[],
      total: ulang.count ?? 0,
      halaman: 1,
    };
  }

  if (error) {
    throw new Error(
      `Gagal mengambil daftar pengumuman admin: ${error.message}`,
      { cause: error },
    );
  }

  return {
    item: (data ?? []) as PengumumanAdminItem[],
    total: count ?? 0,
    halaman: nomorHalaman,
  };
}

const KOLOM_PENGUMUMAN_ADMIN_DETAIL =
  "id, judul, slug, isi, gambar_url, tanggal, dibuat_pada, diperbarui_pada";

export async function ambilPengumumanAdminById(
  id: string,
): Promise<Pengumuman | null> {
  const supabase = await buatKlienSupabaseServer();

  const { data, error } = await supabase
    .from("pengumuman")
    .select(KOLOM_PENGUMUMAN_ADMIN_DETAIL)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail pengumuman admin: ${error.message}`, {
      cause: error,
    });
  }

  return (data as Pengumuman | null) ?? null;
}
