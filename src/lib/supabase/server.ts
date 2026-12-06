import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function ambilKonfigurasiSupabase(): { url: string; kunciPublik: string } {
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

  return { url, kunciPublik };
}

export async function buatKlienSupabaseServer() {
  const { url, kunciPublik } = ambilKonfigurasiSupabase();
  const cookieStore = await cookies();

  return createServerClient(url, kunciPublik, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Component tidak dapat menulis cookie; penyegaran sesi ditangani di src/proxy.ts.
        }
      },
    },
  });
}
