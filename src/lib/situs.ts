export type MediaSosialId = "instagram" | "youtube" | "x";

export interface MediaSosialItem {
  id: MediaSosialId;
  nama: string;
  tautan: string;
  label: string;
}

export interface DataSitus {
  nama: string;
  alamat: string;
  mediaSosial: readonly MediaSosialItem[];
  petaEmbedUrl: string;
}

export const DATA_SITUS: DataSitus = {
  nama: "DPM FMIPA",
  // TODO: Ganti dengan alamat lengkap sekretariat resmi DPM FMIPA.
  alamat: "Sekretariat DPM FMIPA, alamat lengkap akan ditambahkan.",
  // TODO: Ganti setiap tautan media sosial sementara ke akun resmi DPM FMIPA.
  mediaSosial: [
    {
      id: "instagram",
      nama: "Instagram",
      tautan: "https://www.instagram.com",
      label: "Instagram DPM FMIPA",
    },
    {
      id: "youtube",
      nama: "YouTube",
      tautan: "https://www.youtube.com",
      label: "YouTube DPM FMIPA",
    },
    {
      id: "x",
      nama: "X",
      tautan: "https://x.com",
      label: "X DPM FMIPA",
    },
  ],
  // TODO: Ganti titik peta sementara ini dengan lokasi resmi Sekretariat DPM FMIPA sebelum publikasi.
  petaEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d8171143.394364369!2d99.59521822500001!3d-0.06030299999999844!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e1d590076c9f4cb%3A0xa33e84706b2dff47!2sKos%20Putra%20Chris!5e0!3m2!1sid!2sid!4v1798268246639!5m2!1sid!2sid",
};

const URL_SITUS_CADANGAN = "http://localhost:3000";

export function normalisasiUrlSitus(mentah: string | undefined): string {
  const bersih = mentah?.trim();
  if (!bersih) {
    return URL_SITUS_CADANGAN;
  }

  try {
    const url = new URL(bersih);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return URL_SITUS_CADANGAN;
    }
    if (url.username || url.password || !url.hostname) {
      return URL_SITUS_CADANGAN;
    }

    const pathTanpaGarisAkhir = url.pathname.replace(/\/+$/, "");
    return `${url.origin}${pathTanpaGarisAkhir}`;
  } catch {
    return URL_SITUS_CADANGAN;
  }
}

export const URL_SITUS = normalisasiUrlSitus(process.env.NEXT_PUBLIC_SITE_URL);

export function validasiUrlPetaEmbed(
  mentah: string | null | undefined,
): string | null {
  const bersih = mentah?.trim();
  if (!bersih) {
    return null;
  }

  try {
    const url = new URL(bersih);
    if (url.protocol !== "https:") {
      return null;
    }
    if (url.username || url.password) {
      return null;
    }
    const hostValid =
      url.hostname === "www.google.com" || url.hostname === "google.com";
    if (!hostValid || !url.pathname.startsWith("/maps/embed")) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function ambilTautanFormAspirasi(): string | null {
  const mentah = process.env.NEXT_PUBLIC_GOOGLE_FORM_URL?.trim();
  if (!mentah) {
    return null;
  }

  try {
    const url = new URL(mentah);
    if (url.protocol !== "https:") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}
