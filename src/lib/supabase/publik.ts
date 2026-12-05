import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function buatKlienSupabasePublik(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const kunciPublik = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !kunciPublik) {
    const kosong: string[] = [];
    if (!url) kosong.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!kunciPublik) kosong.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

    throw new Error(
      `Konfigurasi Supabase belum lengkap. Variabel lingkungan yang belum diisi: ${kosong.join(", ")}.`,
    );
  }

  // Client ini khusus pembacaan publik tanpa menyimpan sesi di memori atau cookie.
  return createClient(url, kunciPublik, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
