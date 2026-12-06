import type { Metadata } from "next";
import { FormLoginAdmin } from "@/app/admin/login/form-login-admin";

export const metadata: Metadata = {
  title: "Masuk Admin | DPM FMIPA",
  description: "Halaman masuk panel admin website DPM FMIPA.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <main
      id="konten"
      tabIndex={-1}
      className="flex flex-1 flex-col items-center justify-center px-space-base py-space-xl sm:px-space-lg"
    >
      <FormLoginAdmin />
    </main>
  );
}
