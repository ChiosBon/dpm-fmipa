// TODO: Semua isi umum MIPA Mendengar bisa diperbarui kapan saja mengikuti dokumen resmi DPM FMIPA.

export type JenisMasukanId = "aspirasi" | "kritik" | "saran" | "pengaduan";

export interface JenisMasukanItem {
  id: JenisMasukanId;
  nama: string;
  keterangan: string;
}

export interface KontenRuangAspirasi {
  judul: string;
  paragraf: readonly string[];
  kutipan: string;
}

export interface KontenMipaMendengar {
  pengantar: string;
  judulTentang: string;
  paragrafTentang: readonly string[];
  judulJenis: string;
  daftarJenis: readonly JenisMasukanItem[];
  judulAjakan: string;
  keteranganAjakan: string;
  ruangAspirasi: KontenRuangAspirasi;
}

export const KONTEN_MIPA_MENDENGAR: KontenMipaMendengar = {
  pengantar:
    "Saluran resmi bagi HIMA, UKM, dan mahasiswa untuk menyampaikan aspirasi, kritik, saran, atau pengaduan kepada DPM FMIPA.",
  judulTentang: "Tentang MIPA Mendengar",
  paragrafTentang: [
    "MIPA Mendengar adalah ruang terbuka yang disediakan DPM FMIPA bagi mahasiswa untuk menyampaikan aspirasi, kritik, saran, maupun pengaduan seputar kehidupan kampus dan organisasi kemahasiswaan di lingkungan FMIPA.",
    "Masukan disampaikan langsung melalui formulir daring agar terdokumentasi rapi per periode dan dapat menjadi bahan pembahasan DPM FMIPA sesuai tugas dan fungsinya.",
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
    "Isi formulir Ruang Aspirasi Mahasiswa langsung di halaman ini agar aspirasi terdokumentasi rapi untuk ditindaklanjuti DPM FMIPA.",
  ruangAspirasi: {
    judul: "Ruang Aspirasi Mahasiswa",
    paragraf: [
      "Formulir ini disediakan sebagai wadah untuk menampung aspirasi, masukan, kritik, serta saran dari seluruh Himpunan Mahasiswa (HIMA) dan Unit Kegiatan Mahasiswa (UKM) di lingkungan Fakultas Matematika dan Ilmu Pengetahuan Alam Universitas Tanjungpura.",
      "Melalui formulir ini, setiap organisasi mahasiswa diberikan kesempatan untuk menyampaikan berbagai permasalahan, kebutuhan, serta usulan yang berkaitan dengan pengembangan organisasi, fasilitas, akademik, kemahasiswaan, dan lingkungan fakultas.",
      "Seluruh aspirasi yang disampaikan akan dihimpun, didokumentasikan, dan menjadi bahan pertimbangan dalam proses penyampaian serta tindak lanjut kepada pihak terkait.",
    ],
    kutipan:
      "Suara organisasi adalah bagian dari representasi mahasiswa. Setiap aspirasi berarti dan layak untuk didengar.",
  },
};
