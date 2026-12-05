// TODO: Semua isi di file ini adalah teks sementara dan harus diganti dengan teks resmi DPM FMIPA.

export interface KontenTentang {
  pengantar: string;
  profil: readonly string[];
  sejarah: readonly string[];
  visi: string;
  misi: readonly string[];
  tugasFungsi: readonly string[];
}

export const KONTEN_TENTANG: KontenTentang = {
  pengantar:
    "Profil singkat, sejarah, visi dan misi, serta tugas dan fungsi Dewan Perwakilan Mahasiswa FMIPA.",
  profil: [
    "Dewan Perwakilan Mahasiswa Fakultas Matematika dan Ilmu Pengetahuan Alam (DPM FMIPA) adalah organisasi legislatif mahasiswa di lingkungan FMIPA yang menampung aspirasi mahasiswa, menyusun aturan kelembagaan, dan mengawasi jalannya organisasi kemahasiswaan di tingkat fakultas.",
    "Teks profil lengkap mengenai kedudukan, struktur kelembagaan, dan ruang lingkup kerja DPM FMIPA sedang disiapkan dan akan diperbarui menggunakan dokumen resmi organisasi.",
  ],
  sejarah: [
    "Keberadaan DPM FMIPA tumbuh seiring kebutuhan mahasiswa di lingkungan FMIPA akan lembaga perwakilan yang menyalurkan aspirasi serta menjaga tata kelola organisasi kemahasiswaan secara tertib dan terbuka.",
    "Catatan sejarah resmi mengenai pembentukan dan perjalanan DPM FMIPA sedang disusun ulang agar sesuai dengan arsip organisasi, dan akan melengkapi bagian ini setelah tersedia.",
  ],
  visi: "Mewujudkan lembaga legislatif mahasiswa FMIPA yang terbuka, bertanggung jawab, dan berpihak pada aspirasi seluruh mahasiswa.",
  misi: [
    "Menyerap, mengolah, dan menyampaikan aspirasi mahasiswa FMIPA secara terbuka dan berkelanjutan.",
    "Menyusun serta menyempurnakan produk hukum organisasi kemahasiswaan yang jelas dan dapat dipertanggungjawabkan.",
    "Menjalankan fungsi pengawasan terhadap pelaksanaan program kerja lembaga kemahasiswaan di lingkungan FMIPA secara objektif.",
    "Membangun komunikasi dan kerja sama yang sehat antarlembaga kemahasiswaan serta sivitas akademika FMIPA.",
  ],
  tugasFungsi: [
    "Fungsi legislasi, yaitu merancang, membahas, dan menetapkan peraturan serta ketetapan organisasi kemahasiswaan di lingkungan FMIPA.",
    "Fungsi pengawasan, yaitu memantau dan mengevaluasi pelaksanaan program kerja serta kebijakan lembaga eksekutif mahasiswa di tingkat fakultas.",
    "Fungsi aspirasi dan advokasi, yaitu menghimpun masukan mahasiswa FMIPA dan menyampaikannya kepada pihak terkait secara terstruktur.",
    "Fungsi penganggaran, yaitu membahas dan mengawal ketentuan pengelolaan anggaran organisasi kemahasiswaan sesuai aturan yang berlaku.",
  ],
};
