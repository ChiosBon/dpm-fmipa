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
  // TODO: Isi alamat src dari Google Maps (buka lokasi > Bagikan > Sematkan peta > salin nilai src iframe).
  petaEmbedUrl: "",
};
