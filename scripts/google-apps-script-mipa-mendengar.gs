/**
 * Google Apps Script: Penerima Ruang Aspirasi Mahasiswa (MIPA Mendengar DPM FMIPA)
 *
 * Cara pasang (2 menit):
 * 1. Buat 1 file Google Sheet baru (mis. "Rekap MIPA Mendengar DPM FMIPA").
 * 2. Buka menu Ekstensi -> Apps Script, lalu tempel seluruh kode ini menggantikan isi lama.
 * 3. Buka Setelan Proyek (ikon roda gigi) -> Properti skrip -> tambahkan:
 *    - ASPIRASI_SECRET : string acak rahasia yang sama dengan ASPIRASI_SCRIPT_SECRET di .env.local
 *    - (Opsional) ASPIRASI_DRIVE_FOLDER_ID : ID folder Google Drive tujuan lampiran bukti
 * 4. Klik Terapkan (Deploy) -> Deployment baru -> pilih jenis "Aplikasi web":
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 5. Salin URL Web App (https://script.google.com/macros/s/.../exec) ke ASPIRASI_SCRIPT_URL di .env.local.
 *
 * Catatan:
 * - Semua kiriman masuk ke 1 file Google Sheet yang sama dan otomatis membuat tab baru tiap bulan (format YYYY-MM, zona WIB).
 * - Lampiran bukti (jika ada) otomatis disimpan ke folder "Lampiran MIPA Mendengar/<YYYY-MM>" di Google Drive pemilik Sheet
 *   dan tetap privat (hanya bisa dibuka pengurus yang punya akses Drive).
 */

var HEADER_KOLOM = [
  "Waktu (WIB)",
  "Nama Organisasi",
  "Jenis Organisasi",
  "Nama Perwakilan",
  "Kategori Aspirasi",
  "Aspirasi",
  "Permasalahan / Latar Belakang",
  "Solusi / Harapan",
  "Tingkat Urgensi",
  "Ada Bukti",
  "Lampiran / Tautan Bukti",
  "Pernah Disampaikan",
  "Bersedia Dihubungi",
  "Kontak Perwakilan",
  "Catatan Tambahan",
];

var LEBAR_KOLOM = [
  170, 210, 200, 190, 240, 320, 320, 320, 150, 110, 280, 150, 150, 190, 260,
];

function buatResponsJson(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function ambilAtauBuatTabBulan(spreadsheet, namaTab) {
  var tab = spreadsheet.getSheetByName(namaTab);
  if (tab) {
    return tab;
  }

  tab = spreadsheet.insertSheet(namaTab);
  var rentangHeader = tab.getRange(1, 1, 1, HEADER_KOLOM.length);
  rentangHeader.setValues([HEADER_KOLOM]);
  rentangHeader.setBackground("#1257E3");
  rentangHeader.setFontColor("#FFFFFF");
  rentangHeader.setFontWeight("bold");
  rentangHeader.setVerticalAlignment("middle");
  tab.setRowHeight(1, 34);
  tab.setFrozenRows(1);

  for (var i = 0; i < LEBAR_KOLOM.length; i++) {
    tab.setColumnWidth(i + 1, LEBAR_KOLOM[i]);
  }

  return tab;
}

function ambilAtauBuatFolderBukti(namaTab) {
  var properti = PropertiesService.getScriptProperties();
  var folderId = properti.getProperty("ASPIRASI_DRIVE_FOLDER_ID");
  var folderInduk = null;

  if (folderId) {
    folderInduk = DriveApp.getFolderById(folderId);
  } else {
    var namaInduk = "Lampiran MIPA Mendengar";
    var cariInduk = DriveApp.getFoldersByName(namaInduk);
    if (cariInduk.hasNext()) {
      folderInduk = cariInduk.next();
    } else {
      folderInduk = DriveApp.createFolder(namaInduk);
    }
  }

  var cariBulan = folderInduk.getFoldersByName(namaTab);
  if (cariBulan.hasNext()) {
    return cariBulan.next();
  }
  return folderInduk.createFolder(namaTab);
}

function simpanLampiranDrive(namaTab, namaOrganisasi, berkas) {
  if (!berkas || !berkas.base64 || !berkas.mimeType) {
    return "";
  }

  var folderBulan = ambilAtauBuatFolderBukti(namaTab);
  var bytes = Utilities.base64Decode(berkas.base64);
  var namaBersih = String(berkas.nama || "lampiran-aspirasi").replace(
    /[^a-zA-Z0-9._-]+/g,
    "-",
  );
  var awalanOrg = String(namaOrganisasi || "organisasi")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  var namaFinal = (awalanOrg ? awalanOrg + "_" : "") + namaBersih;

  var blob = Utilities.newBlob(bytes, berkas.mimeType, namaFinal);
  var file = folderBulan.createFile(blob);
  return file.getUrl();
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!rawBody) {
      return buatResponsJson({ ok: false, pesan: "Payload kosong." });
    }

    var payload = JSON.parse(rawBody);
    var rahasiaTersimpan =
      PropertiesService.getScriptProperties().getProperty("ASPIRASI_SECRET") || "";

    if (!rahasiaTersimpan || payload.secret !== rahasiaTersimpan) {
      return buatResponsJson({ ok: false, pesan: "Akses ditolak." });
    }

    var namaTab = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM");
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var tab = ambilAtauBuatTabBulan(spreadsheet, namaTab);

    var daftarBukti = [];
    if (payload.berkas && payload.berkas.base64) {
      var urlDrive = simpanLampiranDrive(
        namaTab,
        payload.namaOrganisasi,
        payload.berkas,
      );
      if (urlDrive) {
        daftarBukti.push(urlDrive);
      }
    }
    if (payload.tautanBukti) {
      daftarBukti.push(payload.tautanBukti);
    }

    var waktuWib =
      payload.waktuWib ||
      Utilities.formatDate(new Date(), "Asia/Jakarta", "dd/MM/yyyy HH:mm") + " WIB";

    var barisBaru = [
      waktuWib,
      payload.namaOrganisasi || "",
      payload.jenisOrganisasi || "",
      payload.namaPerwakilan || "",
      payload.kategoriAkhir || "",
      payload.isiAspirasi || "",
      payload.latarBelakang || "",
      payload.solusiHarapan || "",
      payload.tingkatUrgensi || "",
      payload.adaBukti || "",
      daftarBukti.join(" | "),
      payload.pernahDisampaikan || "",
      payload.bersediaDihubungi || "",
      payload.kontakPerwakilan || "",
      payload.catatanTambahan || "",
    ];

    tab.appendRow(barisBaru);

    return buatResponsJson({
      ok: true,
      periode: namaTab,
      baris: tab.getLastRow(),
    });
  } catch (err) {
    return buatResponsJson({
      ok: false,
      pesan: String(err && err.message ? err.message : err),
    });
  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}
