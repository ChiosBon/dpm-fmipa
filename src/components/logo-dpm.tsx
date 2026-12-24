import Image from "next/image";

export type UkuranLogoDpm = "header" | "sedang" | "hero";

interface LogoDpmProps {
  ukuran?: UkuranLogoDpm;
  prioritas?: boolean;
  dekoratif?: boolean;
}

const KONFIGURASI_LOGO: Record<
  UkuranLogoDpm,
  {
    px: number;
    sizes: string;
    kelasGambar: string;
  }
> = {
  header: {
    px: 32,
    sizes: "32px",
    kelasGambar: "h-8 w-8 shrink-0 object-contain",
  },
  sedang: {
    px: 56,
    sizes: "56px",
    kelasGambar: "h-12 w-12 shrink-0 object-contain md:h-14 md:w-14",
  },
  hero: {
    px: 80,
    sizes: "(max-width: 767px) 72px, 80px",
    kelasGambar: "h-full w-full object-contain",
  },
};

export function LogoDpm({
  ukuran = "header",
  prioritas = false,
  dekoratif = true,
}: LogoDpmProps) {
  const cfg = KONFIGURASI_LOGO[ukuran];

  const gambar = (
    <Image
      src="/images/logo-dpm-fmipa.png"
      alt={dekoratif ? "" : "Logo DPM FMIPA"}
      aria-hidden={dekoratif ? true : undefined}
      width={cfg.px}
      height={cfg.px}
      sizes={cfg.sizes}
      loading={prioritas ? "eager" : undefined}
      fetchPriority={prioritas ? "high" : undefined}
      className={cfg.kelasGambar}
    />
  );

  if (ukuran === "hero") {
    return (
      <span
        aria-hidden={dekoratif ? true : undefined}
        className="inline-flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-[0_14px_34px_-10px_rgba(9,28,71,0.42)] ring-4 ring-white/25 md:h-[96px] md:w-[96px] md:p-2"
      >
        {gambar}
      </span>
    );
  }

  return gambar;
}
