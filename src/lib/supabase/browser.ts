import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function buatKlienSupabaseBrowser(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const kunciPublik = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !kunciPublik) {
    const kosong: string[] = [];
    if (!url) kosong.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!kunciPublik) kosong.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

    throw new Error(
      `Konfigurasi Supabase browser belum lengkap. Variabel lingkungan yang belum diisi: ${kosong.join(", ")}.`,
    );
  }

  // Hanya memakai kunci publik tanpa menyimpan sesi, khusus unggah bertanda tangan.
  return createClient(url, kunciPublik, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
