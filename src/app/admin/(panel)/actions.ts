"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";

export async function keluarAdmin(): Promise<never> {
  try {
    const supabase = await buatKlienSupabaseServer();
    await supabase.auth.signOut();
  } catch (error) {
    unstable_rethrow(error);
  }

  redirect("/admin/login");
}
