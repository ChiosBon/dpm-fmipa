"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";

// Sengaja tidak memanggil pastikanAdmin() agar cookie sesi rusak atau kedaluwarsa tetap bisa dibersihkan.
export async function keluarAdmin(): Promise<never> {
  try {
    const supabase = await buatKlienSupabaseServer();
    await supabase.auth.signOut();
  } catch (error) {
    unstable_rethrow(error);
  }

  redirect("/admin/login");
}
