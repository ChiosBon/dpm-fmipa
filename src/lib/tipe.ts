export type JabatanPimpinan = "ketua" | "sekretaris" | "bendahara";

export type JabatanKomisi = "ketua_komisi" | "anggota_komisi";

export type JabatanAnggota = JabatanPimpinan | JabatanKomisi;

export type NomorKomisi = 1 | 2 | 3 | 4;

export type JenisProdukHukum =
  | "peraturan"
  | "undang_undang"
  | "ketetapan"
  | "keputusan";

export interface Pengumuman {
  id: string;
  judul: string;
  slug: string;
  isi: string;
  gambar_url: string | null;
  tanggal: string;
  dibuat_pada: string;
  diperbarui_pada: string;
}

export interface Anggota {
  id: string;
  nama: string;
  jabatan: JabatanAnggota;
  komisi: NomorKomisi | null;
  foto_url: string | null;
  urutan: number;
  dibuat_pada: string;
}

export interface ProdukHukum {
  id: string;
  judul: string;
  nomor: string;
  jenis: JenisProdukHukum;
  tahun: number;
  file_url: string;
  dibuat_pada: string;
}
