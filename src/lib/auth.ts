import type { User } from "@supabase/supabase-js";
import { redirect, unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";

// Panggil pastikanAdmin() di awal setiap halaman admin dan setiap Server Action admin; proxy.ts hanya lapisan pertama.
export const pastikanAdmin = cache(async (): Promise<User> => {
  try {
    const supabase = await buatKlienSupabaseServer();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      redirect("/admin/login");
    }

    return user;
  } catch (error) {
    unstable_rethrow(error);
    redirect("/admin/login");
  }
});
