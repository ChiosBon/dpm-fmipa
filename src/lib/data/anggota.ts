import { cacheLife, cacheTag } from "next/cache";
import { buatKlienSupabasePublik } from "@/lib/supabase/publik";
import type { Anggota, JabatanPimpinan, NomorKomisi } from "@/lib/tipe";
import { urutkanKelompok } from "@/lib/urutan";

export const TAG_CACHE_ANGGOTA = "anggota";

const KOLOM_ANGGOTA =
  "id, nama, jabatan, komisi, foto_url, urutan, dibuat_pada";

const URUTAN_PIMPINAN: readonly JabatanPimpinan[] = [
  "ketua",
  "sekretaris",
  "bendahara",
];

const DAFTAR_KOMISI: readonly NomorKomisi[] = [1, 2, 3, 4];

export interface KelompokKomisi {
  nomor: NomorKomisi;
  ketua: Anggota | null;
  anggota: Anggota[];
}

export interface StrukturAnggotaParlemen {
  pimpinan: Anggota[];
  komisi: KelompokKomisi[];
}

export async function ambilPimpinanBeranda(): Promise<Anggota[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_ANGGOTA);

  const supabase = buatKlienSupabasePublik();

  const { data, error } = await supabase
    .from("anggota")
    .select(KOLOM_ANGGOTA)
    .in("jabatan", ["ketua", "sekretaris", "bendahara", "ketua_komisi"])
    .order("urutan", { ascending: true })
    .order("dibuat_pada", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Gagal mengambil data pimpinan beranda: ${error.message}`, {
      cause: error,
    });
  }

  const baris = (data ?? []) as Anggota[];
  const hasil: Anggota[] = [];

  for (const jabatan of URUTAN_PIMPINAN) {
    const cocok = baris.find((item) => item.jabatan === jabatan);
    if (cocok) {
      hasil.push(cocok);
    }
  }

  for (const nomor of DAFTAR_KOMISI) {
    const cocok = baris.find(
      (item) => item.jabatan === "ketua_komisi" && item.komisi === nomor,
    );
    if (cocok) {
      hasil.push(cocok);
    }
  }

  return hasil;
}

export async function ambilAnggotaParlemen(): Promise<StrukturAnggotaParlemen> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CACHE_ANGGOTA);

  const supabase = buatKlienSupabasePublik();

  const { data, error } = await supabase
    .from("anggota")
    .select(KOLOM_ANGGOTA)
    .order("urutan", { ascending: true })
    .order("dibuat_pada", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Gagal mengambil data anggota parlemen: ${error.message}`, {
      cause: error,
    });
  }

  const baris = (data ?? []) as Anggota[];

  const pimpinan: Anggota[] = [];
  for (const jabatan of URUTAN_PIMPINAN) {
    const cocok = baris.find((item) => item.jabatan === jabatan);
    if (cocok) {
      pimpinan.push(cocok);
    }
  }

  const komisi: KelompokKomisi[] = DAFTAR_KOMISI.map((nomor) => {
    const ketua =
      baris.find(
        (item) => item.jabatan === "ketua_komisi" && item.komisi === nomor,
      ) ?? null;

    const anggota = urutkanKelompok(
      baris.filter(
        (item) => item.jabatan === "anggota_komisi" && item.komisi === nomor,
      ),
    );

    return { nomor, ketua, anggota };
  });

  return { pimpinan, komisi };
}
