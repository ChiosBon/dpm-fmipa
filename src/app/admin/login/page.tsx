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
    <div className="flex min-h-[100dvh] flex-1 flex-col bg-surface">
      <div className="clearday-sky-panel relative overflow-hidden pt-14 pb-28 sm:pt-16 sm:pb-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[180px] bg-[radial-gradient(ellipse_at_bottom,rgba(191,224,255,0.4)_0%,rgba(191,224,255,0)_72%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          fill="none"
          className="pointer-events-none absolute -top-24 -right-24 h-[300px] w-[300px] text-white/14 md:h-[380px] md:w-[380px]"
        >
          <circle cx="210" cy="210" r="92" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="210" cy="210" r="144" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="210" cy="210" r="196" stroke="currentColor" strokeWidth="1.25" />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 320 320"
          fill="none"
          className="pointer-events-none absolute bottom-4 -left-20 hidden h-[240px] w-[240px] text-white/12 sm:block"
        >
          <circle cx="160" cy="160" r="68" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="160" cy="160" r="118" stroke="currentColor" strokeWidth="1.25" />
        </svg>

        <div className="relative z-10 mx-auto max-w-container px-space-base text-center sm:px-space-lg">
          <p className="text-label font-medium text-on-sky-variant">
            Dewan Perwakilan Mahasiswa FMIPA
          </p>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 84"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-[36px] w-full fill-surface md:h-[58px] lg:h-[72px]"
        >
          <path d="M0 0 Q720 168 1440 0 L1440 84 L0 84 Z" />
        </svg>
      </div>

      <main
        id="konten"
        tabIndex={-1}
        className="relative z-20 -mt-20 flex flex-1 flex-col items-center px-space-base pb-space-xxl sm:-mt-28 sm:px-space-lg"
      >
        <FormLoginAdmin />
      </main>
    </div>
  );
}
