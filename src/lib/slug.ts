import type { SupabaseClient } from "@supabase/supabase-js";

export const PANJANG_MAKS_SLUG = 80;
const SLUG_CADANGAN = "pengumuman";

export function buatSlug(judul: string): string {
  const bersih = judul
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, PANJANG_MAKS_SLUG)
    .replace(/-+$/g, "");

  return bersih || SLUG_CADANGAN;
}

export function tambahAkhiranSlug(dasar: string, nomor: number): string {
  const dasarBersih = buatSlug(dasar);
  if (nomor <= 1) {
    return dasarBersih;
  }

  const akhiran = `-${nomor}`;
  const potongan = dasarBersih
    .slice(0, Math.max(1, PANJANG_MAKS_SLUG - akhiran.length))
    .replace(/-+$/g, "");

  return `${potongan || SLUG_CADANGAN}${akhiran}`;
}

export function adalahErrorUnikPostgres(
  error: { code?: string | null } | null | undefined,
): boolean {
  return error?.code === "23505";
}

export async function buatSlugUnik(
  supabase: SupabaseClient,
  judul: string,
  nomorAwal = 1,
): Promise<string> {
  const dasar = buatSlug(judul);
  const { data, error } = await supabase
    .from("pengumuman")
    .select("slug")
    .or(`slug.eq.${dasar},slug.like.${dasar}-%`);

  if (error) {
    throw new Error(`Gagal memeriksa ketersediaan slug: ${error.message}`, {
      cause: error,
    });
  }

  const sudahAda = new Set(
    (data ?? [])
      .map((baris) => (typeof baris.slug === "string" ? baris.slug : ""))
      .filter(Boolean),
  );

  let urutan = Math.max(1, nomorAwal);
  for (let percobaan = 0; percobaan < 200; percobaan += 1) {
    const kandidat =
      urutan === 1 ? dasar : tambahAkhiranSlug(dasar, urutan);
    if (!sudahAda.has(kandidat)) {
      return kandidat;
    }
    urutan += 1;
  }

  return tambahAkhiranSlug(dasar, Date.now() % 100000);
}
