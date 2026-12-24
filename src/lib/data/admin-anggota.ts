import { bersihkanKataKunci } from "@/lib/pencarian";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import type { Anggota, JabatanAnggota, NomorKomisi } from "@/lib/tipe";
import { urutkanKelompok } from "@/lib/urutan";

export const BATAS_DAFTAR_ANGGOTA_ADMIN = 500;

const KOLOM_ANGGOTA_ADMIN =
  "id, nama, jabatan, komisi, foto_url, urutan, dibuat_pada";

type KlienSupabaseServer = Awaited<ReturnType<typeof buatKlienSupabaseServer>>;

export interface ParameterDaftarAnggotaAdmin {
  q?: string;
}

export interface HasilDaftarAnggotaAdmin {
  item: Anggota[];
  total: number;
  terpotong: boolean;
}

export interface ParameterCekPosisiTunggal {
  jabatan: JabatanAnggota;
  komisi: NomorKomisi | null;
  kecualiId?: string;
}

export interface PemegangPosisiTunggal {
  id: string;
  nama: string;
}

export async function ambilDaftarAnggotaAdmin({
  q,
}: ParameterDaftarAnggotaAdmin = {}): Promise<HasilDaftarAnggotaAdmin> {
  const kataKunci = bersihkanKataKunci(q ?? "");
  const supabase = await buatKlienSupabaseServer();

  let kueri = supabase
    .from("anggota")
    .select(KOLOM_ANGGOTA_ADMIN, { count: "exact" });

  if (kataKunci) {
    kueri = kueri.ilike("nama", `%${kataKunci}%`);
  }

  const { data, count, error } = await kueri
    .order("urutan", { ascending: true })
    .order("dibuat_pada", { ascending: true })
    .order("id", { ascending: true })
    .limit(BATAS_DAFTAR_ANGGOTA_ADMIN);

  if (error) {
    throw new Error(`Gagal mengambil daftar anggota admin: ${error.message}`, {
      cause: error,
    });
  }

  const item = (data ?? []) as Anggota[];
  const total = typeof count === "number" ? count : item.length;

  return {
    item,
    total,
    terpotong: total > item.length,
  };
}

export async function ambilAnggotaAdminById(
  id: string,
): Promise<Anggota | null> {
  const supabase = await buatKlienSupabaseServer();

  const { data, error } = await supabase
    .from("anggota")
    .select(KOLOM_ANGGOTA_ADMIN)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail anggota admin: ${error.message}`, {
      cause: error,
    });
  }

  return (data as Anggota | null) ?? null;
}

export async function cekPosisiTunggal(
  { jabatan, komisi, kecualiId }: ParameterCekPosisiTunggal,
  klien?: KlienSupabaseServer,
): Promise<PemegangPosisiTunggal | null> {
  if (jabatan === "anggota_komisi") {
    return null;
  }

  if (jabatan === "ketua_komisi" && komisi === null) {
    return null;
  }

  const supabase = klien ?? (await buatKlienSupabaseServer());

  let kueri = supabase
    .from("anggota")
    .select("id, nama")
    .eq("jabatan", jabatan);

  if (jabatan === "ketua_komisi" && komisi !== null) {
    kueri = kueri.eq("komisi", komisi);
  }

  if (kecualiId) {
    kueri = kueri.neq("id", kecualiId);
  }

  const { data, error } = await kueri
    .order("dibuat_pada", { ascending: true })
    .order("id", { ascending: true })
    .limit(1);

  if (error) {
    throw new Error(`Gagal memeriksa posisi anggota: ${error.message}`, {
      cause: error,
    });
  }

  const baris = data?.[0];
  if (!baris) {
    return null;
  }

  return {
    id: String(baris.id),
    nama: String(baris.nama),
  };
}

export async function ambilKelompokKomisi(
  komisi: NomorKomisi,
  klien?: KlienSupabaseServer,
): Promise<Anggota[]> {
  const supabase = klien ?? (await buatKlienSupabaseServer());

  const { data, error } = await supabase
    .from("anggota")
    .select(KOLOM_ANGGOTA_ADMIN)
    .eq("jabatan", "anggota_komisi")
    .eq("komisi", komisi)
    .order("urutan", { ascending: true })
    .order("dibuat_pada", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Gagal mengambil anggota komisi: ${error.message}`, {
      cause: error,
    });
  }

  return urutkanKelompok((data ?? []) as Anggota[]);
}

export interface HasilAnggotaKomisiAdmin {
  ketua: Anggota | null;
  anggota: Anggota[];
  semua: Anggota[];
}

export async function ambilAnggotaKomisiAdmin(
  komisi: NomorKomisi,
  klien?: KlienSupabaseServer,
): Promise<HasilAnggotaKomisiAdmin> {
  const supabase = klien ?? (await buatKlienSupabaseServer());

  const { data, error } = await supabase
    .from("anggota")
    .select(KOLOM_ANGGOTA_ADMIN)
    .eq("komisi", komisi)
    .in("jabatan", ["ketua_komisi", "anggota_komisi"])
    .order("urutan", { ascending: true })
    .order("dibuat_pada", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Gagal mengambil data komisi: ${error.message}`, {
      cause: error,
    });
  }

  const semua = (data ?? []) as Anggota[];
  const daftarKetua = semua.filter((baris) => baris.jabatan === "ketua_komisi");
  const ketua = daftarKetua[0] ?? null;
  const ketuaTambahan = daftarKetua.slice(1);
  const anggotaBiasa = semua.filter(
    (baris) => baris.jabatan === "anggota_komisi",
  );

  return {
    ketua,
    anggota: urutkanKelompok([...anggotaBiasa, ...ketuaTambahan]),
    semua,
  };
}
