// Skrip pembangkit 4 berkas PDF contoh minimal (tanpa paket tambahan) untuk pengujian Produk Hukum.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FOLDER_SKRIP = dirname(fileURLToPath(import.meta.url));
const FOLDER_KELUARAN = join(FOLDER_SKRIP, "pdf-contoh");

function escapePdfString(teks) {
  return teks
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buatAliranHalaman(barisDaftar) {
  const perintah = ["BT"];
  let y = 760;

  for (const baris of barisDaftar) {
    const font = baris.tebal ? "F2" : "F1";
    const ukuran = baris.ukuran ?? 12;
    const jarak = baris.jarak ?? ukuran + 8;

    perintah.push(`/${font} ${ukuran} Tf`);
    perintah.push(`1 0 0 1 60 ${y} Tm`);
    perintah.push(`(${escapePdfString(baris.teks)}) Tj`);
    y -= jarak;
  }

  perintah.push("ET");
  return perintah.join("\n");
}

function bangunPdf(daftarHalaman) {
  const objek = [];

  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold
  const idHalaman = daftarHalaman.map((_, indeks) => 5 + indeks * 2);
  const daftarKids = idHalaman.map((id) => `${id} 0 R`).join(" ");

  objek.push("<< /Type /Catalog /Pages 2 0 R >>");
  objek.push(
    `<< /Type /Pages /Kids [${daftarKids}] /Count ${daftarHalaman.length} >>`,
  );
  objek.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objek.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  daftarHalaman.forEach((barisDaftar, indeks) => {
    const idIsi = 6 + indeks * 2;
    const isiStream = buatAliranHalaman(barisDaftar);
    const panjangByte = Buffer.byteLength(isiStream, "ascii");

    objek.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${idIsi} 0 R >>`,
    );
    objek.push(
      `<< /Length ${panjangByte} >>\nstream\n${isiStream}\nendstream`,
    );
  });

  const bagian = ["%PDF-1.4\n"];
  let posisiByte = Buffer.byteLength(bagian[0], "ascii");
  const offsetObjek = [];

  objek.forEach((isiObjek, indeks) => {
    const nomorObjek = indeks + 1;
    offsetObjek.push(posisiByte);
    const blok = `${nomorObjek} 0 obj\n${isiObjek}\nendobj\n`;
    bagian.push(blok);
    posisiByte += Buffer.byteLength(blok, "ascii");
  });

  const offsetXref = posisiByte;
  const jumlahEntri = objek.length + 1;
  const barisXref = [
    `xref\n0 ${jumlahEntri}\n`,
    "0000000000 65535 f \n",
    ...offsetObjek.map(
      (offset) => `${String(offset).padStart(10, "0")} 00000 n \n`,
    ),
  ];

  bagian.push(barisXref.join(""));
  bagian.push(
    `trailer\n<< /Size ${jumlahEntri} /Root 1 0 R >>\nstartxref\n${offsetXref}\n%%EOF\n`,
  );

  return Buffer.from(bagian.join(""), "ascii");
}

function buatHalamanTunggal(namaJenis) {
  return [
    [
      { teks: "DOKUMEN CONTOH (Dummy)", tebal: true, ukuran: 20, jarak: 34 },
      { teks: `Jenis: ${namaJenis}`, tebal: true, ukuran: 14, jarak: 26 },
      { teks: "Bukan dokumen resmi DPM FMIPA.", ukuran: 12, jarak: 24 },
      {
        teks: "Berkas PDF ini hanya dipakai untuk pengujian tampilan dan unduhan.",
        ukuran: 11,
        jarak: 20,
      },
      {
        teks: "Hapus berkas contoh ini dari Supabase Storage sebelum peluncuran.",
        ukuran: 11,
        jarak: 20,
      },
    ],
  ];
}

function buatHalamanUndangUndang() {
  return [
    [
      { teks: "DOKUMEN CONTOH (Dummy)", tebal: true, ukuran: 20, jarak: 34 },
      { teks: "Jenis: Undang-Undang", tebal: true, ukuran: 14, jarak: 26 },
      { teks: "Bukan dokumen resmi DPM FMIPA.", ukuran: 12, jarak: 28 },
      { teks: "Halaman 1 dari 3", tebal: true, ukuran: 12, jarak: 22 },
      {
        teks: "Berkas ini sengaja dibuat tiga halaman untuk menguji gulir pembaca PDF.",
        ukuran: 11,
        jarak: 22,
      },
      {
        teks: "Bagian contoh 1: teks pengisi sementara untuk tampilan halaman pertama.",
        ukuran: 11,
        jarak: 20,
      },
      {
        teks: "Bagian contoh 2: tidak berisi aturan atau ketentuan resmi apa pun.",
        ukuran: 11,
        jarak: 20,
      },
    ],
    [
      { teks: "DOKUMEN CONTOH (Dummy)", tebal: true, ukuran: 18, jarak: 30 },
      { teks: "Jenis: Undang-Undang", tebal: true, ukuran: 13, jarak: 24 },
      { teks: "Bukan dokumen resmi DPM FMIPA.", ukuran: 12, jarak: 28 },
      { teks: "Halaman 2 dari 3", tebal: true, ukuran: 12, jarak: 22 },
      {
        teks: "Halaman lanjutan ini memastikan panel pembaca dapat digulir ke bawah.",
        ukuran: 11,
        jarak: 22,
      },
      {
        teks: "Bagian contoh 3: seluruh isi di berkas ini bersifat sementara.",
        ukuran: 11,
        jarak: 20,
      },
    ],
    [
      { teks: "DOKUMEN CONTOH (Dummy)", tebal: true, ukuran: 18, jarak: 30 },
      { teks: "Jenis: Undang-Undang", tebal: true, ukuran: 13, jarak: 24 },
      { teks: "Bukan dokumen resmi DPM FMIPA.", ukuran: 12, jarak: 28 },
      { teks: "Halaman 3 dari 3 (Akhir Dokumen Contoh)", tebal: true, ukuran: 12, jarak: 22 },
      {
        teks: "Hapus berkas contoh ini dari Supabase Storage sebelum rilis.",
        ukuran: 11,
        jarak: 20,
      },
    ],
  ];
}

const DAFTAR_BERKAS = [
  {
    nama: "contoh-peraturan.pdf",
    halaman: buatHalamanTunggal("Peraturan"),
  },
  {
    nama: "contoh-undang-undang.pdf",
    halaman: buatHalamanUndangUndang(),
  },
  {
    nama: "contoh-ketetapan.pdf",
    halaman: buatHalamanTunggal("Ketetapan"),
  },
  {
    nama: "contoh-keputusan.pdf",
    halaman: buatHalamanTunggal("Keputusan"),
  },
];

mkdirSync(FOLDER_KELUARAN, { recursive: true });

for (const berkas of DAFTAR_BERKAS) {
  const isiPdf = bangunPdf(berkas.halaman);
  const lokasi = join(FOLDER_KELUARAN, berkas.nama);
  writeFileSync(lokasi, isiPdf);
  console.log(
    `${berkas.nama}: ${isiPdf.length} byte (${berkas.halaman.length} halaman)`,
  );
}
