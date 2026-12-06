"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";

export interface StatusMasukAdmin {
  errorUmum?: string;
  errorField?: {
    email?: string;
    password?: string;
  };
  emailNilai?: string;
}

const skemaEmail = z.email();

const skemaMasukAdmin = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .max(254, "Email maksimal 254 karakter.")
    .refine(
      (nilai) => skemaEmail.safeParse(nilai).success,
      "Format email tidak valid.",
    ),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .max(128, "Kata sandi maksimal 128 karakter."),
});

function adalahErrorKredensial(error: {
  code?: string;
  status?: number;
  message?: string;
}): boolean {
  if (error.code === "invalid_credentials") {
    return true;
  }
  const pesan = error.message?.toLowerCase() ?? "";
  return (
    error.status === 400 &&
    (pesan.includes("invalid login credentials") ||
      pesan.includes("invalid credentials"))
  );
}

export async function masukAdmin(
  _sebelumnya: StatusMasukAdmin,
  formData: FormData,
): Promise<StatusMasukAdmin> {
  const emailMentah = formData.get("email");
  const passwordMentah = formData.get("password");

  const emailTeks = typeof emailMentah === "string" ? emailMentah : "";
  const passwordTeks = typeof passwordMentah === "string" ? passwordMentah : "";
  const emailDipertahankan = emailTeks.trim().slice(0, 254);

  const hasilValidasi = skemaMasukAdmin.safeParse({
    email: emailTeks,
    password: passwordTeks,
  });

  if (!hasilValidasi.success) {
    const errorField: { email?: string; password?: string } = {};
    for (const isu of hasilValidasi.error.issues) {
      const kolom = isu.path[0];
      if (kolom === "email" && !errorField.email) {
        errorField.email = isu.message;
      } else if (kolom === "password" && !errorField.password) {
        errorField.password = isu.message;
      }
    }

    return {
      errorField,
      emailNilai: emailDipertahankan,
    };
  }

  let berhasilMasuk = false;

  try {
    const supabase = await buatKlienSupabaseServer();
    const { error } = await supabase.auth.signInWithPassword({
      email: hasilValidasi.data.email,
      password: hasilValidasi.data.password,
    });

    if (error) {
      if (adalahErrorKredensial(error)) {
        return {
          errorUmum: "Email atau kata sandi salah.",
          emailNilai: emailDipertahankan,
        };
      }

      return {
        errorUmum: "Tidak dapat masuk saat ini. Coba lagi nanti.",
        emailNilai: emailDipertahankan,
      };
    }

    berhasilMasuk = true;
  } catch (error) {
    unstable_rethrow(error);
    return {
      errorUmum: "Tidak dapat masuk saat ini. Coba lagi nanti.",
      emailNilai: emailDipertahankan,
    };
  }

  if (berhasilMasuk) {
    redirect("/admin");
  }

  return {
    errorUmum: "Tidak dapat masuk saat ini. Coba lagi nanti.",
    emailNilai: emailDipertahankan,
  };
}
