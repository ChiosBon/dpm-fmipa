// TODO: Semua isi di file ini adalah teks sementara dan harus diganti dengan naskah resmi DPM FMIPA serta filosofi resmi Parlemen Regenerasi.

export interface KontenTentang {
  pengantar: string;
  apaItuDpm: readonly string[];
  filosofiParlemen: {
    namaKabinet: string;
    deskripsi: string;
    catatan: string;
  };
  visi: string;
  misi: readonly string[];
}

export const KONTEN_TENTANG: KontenTentang = {
  pengantar:
    "Mengenal profil kelembagaan, filosofi Parlemen Regenerasi, serta visi dan misi Dewan Perwakilan Mahasiswa FMIPA.",
  apaItuDpm: [
    "Dewan Perwakilan Mahasiswa Fakultas Matematika dan Ilmu Pengetahuan Alam (DPM FMIPA) adalah lembaga legislatif mahasiswa di tingkat fakultas yang menampung aspirasi mahasiswa, membentuk produk hukum kemahasiswaan, serta mengawasi jalannya organisasi kemahasiswaan di lingkungan FMIPA.",
    "Penjabaran resmi mengenai kedudukan, struktur wewenang, dan tata kerja DPM FMIPA akan diperbarui mengikuti dokumen AD/ART organisasi.",
  ],
  filosofiParlemen: {
    namaKabinet: "Regenerasi",
    deskripsi:
      "Parlemen Regenerasi membawa semangat pembaruan yang berpijak pada keberlanjutan nilai kelembagaan: menjaga tradisi musyawarah yang tertib, membuka ruang aspirasi yang lebih dekat dengan mahasiswa, serta menyiapkan estafet kepemimpinan legislatif FMIPA yang berintegritas.",
    catatan:
      "Penjelasan lengkap makna filosofi dan simbol Parlemen Regenerasi akan dilengkapi sesuai ketetapan resmi periode berjalan.",
  },
  visi: "Mewujudkan lembaga legislatif mahasiswa FMIPA yang terbuka, bertanggung jawab, dan berpihak pada aspirasi seluruh mahasiswa.",
  misi: [
    "Menyerap, mengolah, dan menyampaikan aspirasi mahasiswa FMIPA secara terbuka dan berkelanjutan.",
    "Menyusun serta menyempurnakan produk hukum organisasi kemahasiswaan yang jelas dan dapat dipertanggungjawabkan.",
    "Menjalankan fungsi pengawasan terhadap pelaksanaan program kerja lembaga kemahasiswaan di lingkungan FMIPA secara objektif.",
    "Membangun komunikasi dan kerja sama yang sehat antarlembaga kemahasiswaan serta sivitas akademika FMIPA.",
  ],
};
