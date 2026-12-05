import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MIPA Mendengar | DPM FMIPA",
  description:
    "Saluran aspirasi, kritik, saran, dan pengaduan mahasiswa kepada DPM FMIPA.",
};

export default function MipaMendengarPage() {
  return (
    <section className="mx-auto flex w-full max-w-container flex-col items-center gap-space-base px-space-lg py-space-xxl text-center md:px-space-xl md:py-space-xxxl">
      <h1 className="max-w-[760px] font-heading text-headline text-on-surface">
        MIPA <span className="whitespace-nowrap text-primary">Mendengar</span>
      </h1>
      <p className="max-w-[560px] text-body text-on-surface-variant">
        Halaman ini sedang disiapkan.
      </p>
    </section>
  );
}
