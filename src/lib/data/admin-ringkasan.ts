import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import type { JenisProdukHukum } from "@/lib/tipe";

export interface RingkasanJumlahAdmin {
  pengumuman: number;
  anggota: number;
  produkHukum: number;
  total: number;
}

export interface PengumumanTerbaruAdmin {
  id: string;
  judul: string;
  slug: string;
  tanggal: string;
}

export interface ProdukHukumTerbaruAdmin {
  id: string;
  judul: string;
  nomor: string;
  jenis: JenisProdukHukum;
  tahun: number;
}

export interface RingkasanDashboardAdmin {
  jumlah: RingkasanJumlahAdmin;
  pengumumanTerbaru: PengumumanTerbaruAdmin[];
  produkHukumTerbaru: ProdukHukumTerbaruAdmin[];
}

export async function ambilRingkasanDashboardAdmin(): Promise<RingkasanDashboardAdmin> {
  const supabase = await buatKlienSupabaseServer();

  const [
    resHitungPengumuman,
    resHitungAnggota,
    resHitungProdukHukum,
    resPengumumanTerbaru,
    resProdukHukumTerbaru,
  ] = await Promise.all([
    supabase.from("pengumuman").select("id", { count: "exact", head: true }),
    supabase.from("anggota").select("id", { count: "exact", head: true }),
    supabase.from("produk_hukum").select("id", { count: "exact", head: true }),
    supabase
      .from("pengumuman")
      .select("id, judul, slug, tanggal")
      .order("tanggal", { ascending: false })
      .order("dibuat_pada", { ascending: false })
      .limit(3),
    supabase
      .from("produk_hukum")
      .select("id, judul, nomor, jenis, tahun")
      .order("tahun", { ascending: false })
      .order("dibuat_pada", { ascending: false })
      .limit(3),
  ]);

  const errorPertama =
    resHitungPengumuman.error ||
    resHitungAnggota.error ||
    resHitungProdukHukum.error ||
    resPengumumanTerbaru.error ||
    resProdukHukumTerbaru.error;

  if (errorPertama) {
    throw new Error(
      `Gagal memuat ringkasan dashboard admin: ${errorPertama.message}`,
      { cause: errorPertama },
    );
  }

  const pengumuman = resHitungPengumuman.count ?? 0;
  const anggota = resHitungAnggota.count ?? 0;
  const produkHukum = resHitungProdukHukum.count ?? 0;

  return {
    jumlah: {
      pengumuman,
      anggota,
      produkHukum,
      total: pengumuman + anggota + produkHukum,
    },
    pengumumanTerbaru: (resPengumumanTerbaru.data ??
      []) as PengumumanTerbaruAdmin[],
    produkHukumTerbaru: (resProdukHukumTerbaru.data ??
      []) as ProdukHukumTerbaruAdmin[],
  };
}
