// TODO: Semua isi di file ini adalah teks sementara dan bisa diganti dengan teks resmi DPM FMIPA.

export type JenisMasukanId = "aspirasi" | "kritik" | "saran" | "pengaduan";

export interface JenisMasukanItem {
  id: JenisMasukanId;
  nama: string;
  keterangan: string;
}

export interface KontenMipaMendengar {
  pengantar: string;
  judulTentang: string;
  paragrafTentang: readonly string[];
  judulJenis: string;
  daftarJenis: readonly JenisMasukanItem[];
  judulAjakan: string;
  keteranganAjakan: string;
}

export const KONTEN_MIPA_MENDENGAR: KontenMipaMendengar = {
  pengantar:
    "Saluran resmi bagi mahasiswa untuk menyampaikan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
  judulTentang: "Tentang MIPA Mendengar",
  paragrafTentang: [
    "MIPA Mendengar adalah ruang terbuka yang disediakan DPM FMIPA bagi mahasiswa untuk menyampaikan aspirasi, kritik, saran, maupun pengaduan seputar kehidupan kampus dan organisasi kemahasiswaan di lingkungan FMIPA.",
    "Masukan disampaikan melalui formulir daring agar terdokumentasi rapi dan dapat menjadi bahan pembahasan DPM FMIPA sesuai tugas dan fungsinya.",
  ],
  judulJenis: "Jenis masukan yang dapat disampaikan",
  daftarJenis: [
    {
      id: "aspirasi",
      nama: "Aspirasi",
      keterangan:
        "Harapan, gagasan, atau kebutuhan mahasiswa FMIPA yang ingin dibawa ke forum kelembagaan.",
    },
    {
      id: "kritik",
      nama: "Kritik",
      keterangan:
        "Penilaian atau catatan perbaikan terhadap kinerja, kebijakan, maupun pelaksanaan kegiatan kemahasiswaan.",
    },
    {
      id: "saran",
      nama: "Saran",
      keterangan:
        "Usulan langkah atau ide konstruktif untuk meningkatkan mutu kegiatan, layanan, dan tata kelola organisasi.",
    },
    {
      id: "pengaduan",
      nama: "Pengaduan",
      keterangan:
        "Laporan mengenai kendala atau persoalan yang dialami mahasiswa di lingkungan akademik maupun kemahasiswaan.",
    },
  ],
  judulAjakan: "Sampaikan masukanmu",
  keteranganAjakan:
    "Formulir daring MIPA Mendengar digunakan untuk mengirimkan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
};
