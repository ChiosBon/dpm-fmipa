"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { namaKomisi } from "@/content/komisi";
import { pastikanAdmin } from "@/lib/auth";
import { ekstrakPathFotoAnggota, validasiUrlFotoAnggota } from "@/lib/berkas";
import {
  ambilAnggotaKomisiAdmin,
  ambilKelompokKomisi,
  cekPosisiTunggal,
} from "@/lib/data/admin-anggota";
import { TAG_CACHE_ANGGOTA } from "@/lib/data/anggota";
import {
  BATAS_UKURAN_GAMBAR_BYTES,
  BUCKET_FOTO_ANGGOTA,
  buatNamaBerkasFoto,
  deteksiTipeGambar,
  ekstensiDariTipeGambar,
  mimeDariTipeGambar,
  validasiPathFotoBaru,
  type TipeGambarDiizinkan,
} from "@/lib/gambar-unggah";
import { labelJabatan } from "@/lib/label";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import type { Anggota, JabatanAnggota, NomorKomisi } from "@/lib/tipe";
import {
  geserDalamKelompok,
  normalisasiKelompok,
  perubahanUrutan,
  urutanBerikutnya,
  type ArahGeser,
} from "@/lib/urutan";
import {
  skemaAnggota,
  skemaArahGeser,
  skemaNomorKomisi,
  skemaUbahKomisi,
  skemaUuid,
} from "@/lib/validasi/anggota";

const PESAN_GALAT_UMUM = "Tidak dapat menyimpan saat ini. Coba lagi nanti.";
const PESAN_GALAT_HAPUS = "Tidak dapat menghapus saat ini. Coba lagi nanti.";
const PESAN_GALAT_GESER =
  "Tidak dapat mengubah urutan saat ini. Coba lagi nanti.";
const PESAN_GALAT_IZIN_FOTO =
  "Tidak dapat menyiapkan unggahan foto. Coba lagi nanti.";
const BATAS_WAKTU_CEK_FOTO_MS = 10_000;

export type HasilIzinUnggahFoto =
  | { status: "ok"; path: string; token: string }
  | { status: "galat"; pesan: string };

export interface ErrorBarisKomisi {
  nama?: string;
  foto?: string;
  umum?: string;
}

export interface StatusFormKomisi {
  errorUmum?: string;
  errorBaris?: Record<string, ErrorBarisKomisi>;
  kunciUlang?: number;
}

export interface StatusHapusAnggota {
  errorUmum?: string;
}

export interface StatusGeserAnggota {
  status?: "sukses" | "netral" | "galat";
  pesan?: string;
  idAnggota?: string;
  arah?: ArahGeser;
  kunciAksi?: number;
}

export interface NilaiFormAnggota {
  nama: string;
  jabatan: string;
  komisi: string;
  hapusFoto?: boolean;
}

export interface ErrorFieldAnggota {
  nama?: string;
  jabatan?: string;
  komisi?: string;
  foto?: string;
}

export interface StatusFormAnggota {
  errorUmum?: string;
  errorField?: ErrorFieldAnggota;
  nilai?: NilaiFormAnggota;
  kunciUlang?: number;
}

type HasilPemeriksaanFoto =
  | { status: "kosong" }
  | { status: "valid"; bytes: Uint8Array; tipe: TipeGambarDiizinkan }
  | { status: "galat"; pesan: string };

type KlienSupabaseServer = Awaited<ReturnType<typeof buatKlienSupabaseServer>>;

function ambilTeksForm(formData: FormData, nama: string): string {
  const nilai = formData.get(nama);
  return typeof nilai === "string" ? nilai : "";
}

async function periksaBerkasFoto(
  nilai: FormDataEntryValue | null,
): Promise<HasilPemeriksaanFoto> {
  if (!(nilai instanceof File)) {
    return { status: "kosong" };
  }

  const namaBersih = nilai.name.trim();
  // Next.js Server Action menserialisasi input file yang kosong sebagai File berukuran 0 dengan nama "" atau "undefined".
  if (
    nilai.size === 0 &&
    (!namaBersih || namaBersih === "undefined" || namaBersih === "blob")
  ) {
    return { status: "kosong" };
  }

  if (nilai.size === 0) {
    return {
      status: "galat",
      pesan: "Berkas foto kosong. Pilih berkas gambar yang valid.",
    };
  }

  if (nilai.size > BATAS_UKURAN_GAMBAR_BYTES) {
    return {
      status: "galat",
      pesan: "Ukuran foto maksimal 2 MB.",
    };
  }

  const bytes = new Uint8Array(await nilai.arrayBuffer());
  if (bytes.byteLength === 0) {
    return {
      status: "galat",
      pesan: "Berkas foto kosong. Pilih berkas gambar yang valid.",
    };
  }

  if (bytes.byteLength > BATAS_UKURAN_GAMBAR_BYTES) {
    return {
      status: "galat",
      pesan: "Ukuran foto maksimal 2 MB.",
    };
  }

  const tipe = deteksiTipeGambar(bytes);
  if (!tipe) {
    return {
      status: "galat",
      pesan: "Format foto harus JPG, PNG, atau WebP.",
    };
  }

  return { status: "valid", bytes, tipe };
}

async function unggahFotoBaru(
  supabase: KlienSupabaseServer,
  bytes: Uint8Array,
  tipe: TipeGambarDiizinkan,
): Promise<{ namaBerkas: string; urlPublik: string }> {
  const namaBerkas = `${randomUUID()}.${ekstensiDariTipeGambar(tipe)}`;
  const { error: errorUnggah } = await supabase.storage
    .from(BUCKET_FOTO_ANGGOTA)
    .upload(namaBerkas, bytes, {
      contentType: mimeDariTipeGambar(tipe),
      upsert: false,
    });

  if (errorUnggah) {
    throw new Error(`Gagal mengunggah foto anggota: ${errorUnggah.message}`, {
      cause: errorUnggah,
    });
  }

  const { data: dataPublik } = supabase.storage
    .from(BUCKET_FOTO_ANGGOTA)
    .getPublicUrl(namaBerkas);

  const urlPublik = validasiUrlFotoAnggota(dataPublik.publicUrl);
  if (!urlPublik) {
    await hapusBerkasFotoAman(supabase, namaBerkas);
    throw new Error("Alamat publik foto hasil unggahan tidak valid.");
  }

  return { namaBerkas, urlPublik };
}

async function hapusBerkasFotoAman(
  supabase: KlienSupabaseServer,
  namaBerkas: string,
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_FOTO_ANGGOTA)
      .remove([namaBerkas]);
    return !error;
  } catch {
    return false;
  }
}

async function rapikanKelompokKomisiAman(
  supabase: KlienSupabaseServer,
  komisi: NomorKomisi,
): Promise<void> {
  try {
    const kelompok = await ambilKelompokKomisi(komisi, supabase);
    if (kelompok.length === 0) {
      return;
    }

    const teratur = normalisasiKelompok(kelompok);
    const daftarUbah = perubahanUrutan(kelompok, teratur);
    for (const baris of daftarUbah) {
      const { error } = await supabase
        .from("anggota")
        .update({ urutan: baris.urutan })
        .eq("id", baris.id)
        .select("id");
      if (error) {
        return;
      }
    }
  } catch {
    // Perapian urutan setelah pindah kelompok atau hapus bersifat usaha terbaik.
  }
}

function buatErrorPosisiTerisi(
  jabatan: JabatanAnggota,
  komisi: NomorKomisi | null,
  namaPemegang: string,
): ErrorFieldAnggota {
  const labelPosisi = labelJabatan(jabatan, komisi);
  const pesan = `Posisi ${labelPosisi} sudah diisi oleh ${namaPemegang}. Ubah atau hapus anggota tersebut lebih dulu.`;

  if (jabatan === "ketua_komisi") {
    return { komisi: pesan };
  }
  return { jabatan: pesan };
}

function kumpulkanErrorField(
  hasilValidasi: ReturnType<typeof skemaAnggota.safeParse>,
  hasilFoto: HasilPemeriksaanFoto,
): ErrorFieldAnggota {
  const errorField: ErrorFieldAnggota = {};
  if (!hasilValidasi.success) {
    for (const isu of hasilValidasi.error.issues) {
      const kolom = isu.path[0];
      if (kolom === "nama" && !errorField.nama) {
        errorField.nama = isu.message;
      } else if (kolom === "jabatan" && !errorField.jabatan) {
        errorField.jabatan = isu.message;
      } else if (kolom === "komisi" && !errorField.komisi) {
        errorField.komisi = isu.message;
      }
    }
  }

  if (hasilFoto.status === "galat") {
    errorField.foto = hasilFoto.pesan;
  }

  return errorField;
}

async function adalahPermintaanHtmlTanpaJs(): Promise<boolean> {
  try {
    const daftarHeader = await headers();
    const accept = daftarHeader.get("accept") ?? "";
    return accept.includes("text/html") && !accept.includes("text/x-component");
  } catch {
    return false;
  }
}

export async function buatAnggota(
  sebelumnya: StatusFormAnggota,
  formData: FormData,
): Promise<StatusFormAnggota> {
  await pastikanAdmin();

  const namaMentah = ambilTeksForm(formData, "nama");
  const jabatanMentah = ambilTeksForm(formData, "jabatan");
  const komisiMentah = ambilTeksForm(formData, "komisi");

  const nilaiDikembalikan: NilaiFormAnggota = {
    nama: namaMentah,
    jabatan: jabatanMentah,
    komisi: komisiMentah,
  };
  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;

  const hasilValidasi = skemaAnggota.safeParse({
    nama: namaMentah,
    jabatan: jabatanMentah,
    komisi: komisiMentah,
  });
  const hasilFoto = await periksaBerkasFoto(formData.get("foto"));

  const errorField = kumpulkanErrorField(hasilValidasi, hasilFoto);
  if (Object.keys(errorField).length > 0 || !hasilValidasi.success) {
    return {
      errorField,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  let namaBerkasBaru: string | null = null;
  let supabase: KlienSupabaseServer | null = null;

  try {
    supabase = await buatKlienSupabaseServer();

    const pemegang = await cekPosisiTunggal(
      {
        jabatan: hasilValidasi.data.jabatan,
        komisi: hasilValidasi.data.komisi,
      },
      supabase,
    );

    if (pemegang) {
      return {
        errorField: buatErrorPosisiTerisi(
          hasilValidasi.data.jabatan,
          hasilValidasi.data.komisi,
          pemegang.nama,
        ),
        nilai: nilaiDikembalikan,
        kunciUlang: kunciBerikutnya,
      };
    }

    let urutanBaru = 0;
    if (
      hasilValidasi.data.jabatan === "anggota_komisi" &&
      hasilValidasi.data.komisi !== null
    ) {
      const kelompok = await ambilKelompokKomisi(
        hasilValidasi.data.komisi,
        supabase,
      );
      urutanBaru = urutanBerikutnya(kelompok);
    }

    let fotoUrl: string | null = null;
    if (hasilFoto.status === "valid") {
      const hasilUnggah = await unggahFotoBaru(
        supabase,
        hasilFoto.bytes,
        hasilFoto.tipe,
      );
      namaBerkasBaru = hasilUnggah.namaBerkas;
      fotoUrl = hasilUnggah.urlPublik;
    }

    const { data: tersimpan, error: errorSimpan } = await supabase
      .from("anggota")
      .insert({
        nama: hasilValidasi.data.nama,
        jabatan: hasilValidasi.data.jabatan,
        komisi: hasilValidasi.data.komisi,
        foto_url: fotoUrl,
        urutan: urutanBaru,
      })
      .select("id");

    if (errorSimpan || !tersimpan || tersimpan.length === 0) {
      throw new Error(
        `Gagal menyimpan anggota: ${errorSimpan?.message ?? "tidak ada baris tersimpan"}`,
        { cause: errorSimpan },
      );
    }
  } catch (error) {
    unstable_rethrow(error);

    if (supabase && namaBerkasBaru) {
      await hapusBerkasFotoAman(supabase, namaBerkasBaru);
    }

    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_ANGGOTA);
  redirect("/admin/anggota?pesan=dibuat");
}

export async function perbaruiAnggota(
  idAnggota: string,
  sebelumnya: StatusFormAnggota,
  formData: FormData,
): Promise<StatusFormAnggota> {
  await pastikanAdmin();

  const namaMentah = ambilTeksForm(formData, "nama");
  const jabatanMentah = ambilTeksForm(formData, "jabatan");
  const komisiMentah = ambilTeksForm(formData, "komisi");
  const hapusFoto = formData.get("hapus_foto") === "on";

  const nilaiDikembalikan: NilaiFormAnggota = {
    nama: namaMentah,
    jabatan: jabatanMentah,
    komisi: komisiMentah,
    hapusFoto,
  };
  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;

  const hasilId = skemaUuid.safeParse(idAnggota);
  if (!hasilId.success) {
    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  const hasilValidasi = skemaAnggota.safeParse({
    nama: namaMentah,
    jabatan: jabatanMentah,
    komisi: komisiMentah,
  });
  const hasilFoto = await periksaBerkasFoto(formData.get("foto"));

  const errorField = kumpulkanErrorField(hasilValidasi, hasilFoto);
  if (Object.keys(errorField).length > 0 || !hasilValidasi.success) {
    return {
      errorField,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  let namaBerkasBaru: string | null = null;
  let gagalHapusBerkasLama = false;
  let supabase: KlienSupabaseServer | null = null;

  try {
    supabase = await buatKlienSupabaseServer();

    const { data: dataLama, error: errorAmbil } = await supabase
      .from("anggota")
      .select("id, jabatan, komisi, foto_url, urutan")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memuat data anggota: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!dataLama) {
      return {
        errorUmum: "Anggota tidak ditemukan.",
        nilai: nilaiDikembalikan,
        kunciUlang: kunciBerikutnya,
      };
    }

    const pemegang = await cekPosisiTunggal(
      {
        jabatan: hasilValidasi.data.jabatan,
        komisi: hasilValidasi.data.komisi,
        kecualiId: hasilId.data,
      },
      supabase,
    );

    if (pemegang) {
      return {
        errorField: buatErrorPosisiTerisi(
          hasilValidasi.data.jabatan,
          hasilValidasi.data.komisi,
          pemegang.nama,
        ),
        nilai: nilaiDikembalikan,
        kunciUlang: kunciBerikutnya,
      };
    }

    const jabatanLama = dataLama.jabatan as JabatanAnggota;
    const komisiLama =
      typeof dataLama.komisi === "number"
        ? (dataLama.komisi as NomorKomisi)
        : null;
    const jabatanBaru = hasilValidasi.data.jabatan;
    const komisiBaru = hasilValidasi.data.komisi;
    const kelompokBerubah =
      jabatanLama !== jabatanBaru || komisiLama !== komisiBaru;

    const fotoUrlLama =
      typeof dataLama.foto_url === "string" ? dataLama.foto_url : null;
    let fotoUrlBaru: string | null = fotoUrlLama;
    let perluHapusLama = false;

    if (hasilFoto.status === "valid") {
      const hasilUnggah = await unggahFotoBaru(
        supabase,
        hasilFoto.bytes,
        hasilFoto.tipe,
      );
      namaBerkasBaru = hasilUnggah.namaBerkas;
      fotoUrlBaru = hasilUnggah.urlPublik;
      perluHapusLama = Boolean(fotoUrlLama);
    } else if (hapusFoto) {
      fotoUrlBaru = null;
      perluHapusLama = Boolean(fotoUrlLama);
    }

    const muatanUpdate: {
      nama: string;
      jabatan: JabatanAnggota;
      komisi: NomorKomisi | null;
      foto_url: string | null;
      urutan?: number;
    } = {
      nama: hasilValidasi.data.nama,
      jabatan: jabatanBaru,
      komisi: komisiBaru,
      foto_url: fotoUrlBaru,
    };

    if (kelompokBerubah) {
      if (jabatanBaru === "anggota_komisi" && komisiBaru !== null) {
        const kelompokBaru = await ambilKelompokKomisi(komisiBaru, supabase);
        muatanUpdate.urutan = urutanBerikutnya(kelompokBaru);
      } else {
        muatanUpdate.urutan = 0;
      }
    }

    const { data: diperbarui, error: errorUpdate } = await supabase
      .from("anggota")
      .update(muatanUpdate)
      .eq("id", hasilId.data)
      .select("id");

    if (errorUpdate || !diperbarui || diperbarui.length === 0) {
      throw new Error(
        `Gagal memperbarui anggota: ${errorUpdate?.message ?? "tidak ada baris diperbarui"}`,
        { cause: errorUpdate },
      );
    }

    if (perluHapusLama) {
      const pathLama = ekstrakPathFotoAnggota(fotoUrlLama);
      if (pathLama && pathLama !== namaBerkasBaru) {
        const terhapus = await hapusBerkasFotoAman(supabase, pathLama);
        if (!terhapus) {
          gagalHapusBerkasLama = true;
        }
      }
    }

    if (
      kelompokBerubah &&
      jabatanLama === "anggota_komisi" &&
      komisiLama !== null
    ) {
      await rapikanKelompokKomisiAman(supabase, komisiLama);
    }
  } catch (error) {
    unstable_rethrow(error);

    if (supabase && namaBerkasBaru) {
      await hapusBerkasFotoAman(supabase, namaBerkasBaru);
    }

    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_ANGGOTA);
  redirect(
    gagalHapusBerkasLama
      ? "/admin/anggota?pesan=diperbarui&peringatan=berkas-lama"
      : "/admin/anggota?pesan=diperbarui",
  );
}

export async function hapusAnggota(
  idAnggota: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _sebelumnya: StatusHapusAnggota,
): Promise<StatusHapusAnggota> {
  await pastikanAdmin();

  const hasilId = skemaUuid.safeParse(idAnggota);
  if (!hasilId.success) {
    return { errorUmum: PESAN_GALAT_HAPUS };
  }

  let tidakDitemukan = false;
  let gagalHapusBerkas = false;

  try {
    const supabase = await buatKlienSupabaseServer();

    const { data: dataLama, error: errorAmbil } = await supabase
      .from("anggota")
      .select("id, foto_url, jabatan, komisi")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memeriksa anggota: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!dataLama) {
      tidakDitemukan = true;
    } else {
      // Minta baris terhapus dikembalikan karena RLS yang menolak delete hanya menghasilkan 0 baris tanpa error.
      const { data: terhapus, error: errorHapus } = await supabase
        .from("anggota")
        .delete()
        .eq("id", hasilId.data)
        .select("id");

      if (errorHapus) {
        throw new Error(`Gagal menghapus anggota: ${errorHapus.message}`, {
          cause: errorHapus,
        });
      }

      if (!terhapus || terhapus.length === 0) {
        return { errorUmum: PESAN_GALAT_HAPUS };
      }

      const fotoUrlLama =
        typeof dataLama.foto_url === "string" ? dataLama.foto_url : null;
      if (fotoUrlLama) {
        const pathLama = ekstrakPathFotoAnggota(fotoUrlLama);
        if (pathLama) {
          const terhapusBerkas = await hapusBerkasFotoAman(supabase, pathLama);
          if (!terhapusBerkas) {
            gagalHapusBerkas = true;
          }
        }
      }

      if (
        dataLama.jabatan === "anggota_komisi" &&
        typeof dataLama.komisi === "number"
      ) {
        await rapikanKelompokKomisiAman(
          supabase,
          dataLama.komisi as NomorKomisi,
        );
      }
    }
  } catch (error) {
    unstable_rethrow(error);
    return { errorUmum: PESAN_GALAT_HAPUS };
  }

  if (tidakDitemukan) {
    redirect("/admin/anggota?pesan=tidak-ditemukan");
  }

  updateTag(TAG_CACHE_ANGGOTA);
  redirect(
    gagalHapusBerkas
      ? "/admin/anggota?pesan=dihapus&peringatan=berkas-hapus"
      : "/admin/anggota?pesan=dihapus",
  );
}

export async function geserAnggota(
  idAnggota: string,
  arah: ArahGeser,
  sebelumnya: StatusGeserAnggota,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _formData?: FormData,
): Promise<StatusGeserAnggota> {
  await pastikanAdmin();

  const kunciBerikutnya = (sebelumnya.kunciAksi ?? 0) + 1;
  const hasilId = skemaUuid.safeParse(idAnggota);
  const hasilArah = skemaArahGeser.safeParse(arah);

  if (!hasilId.success || !hasilArah.success) {
    return {
      status: "galat",
      pesan: PESAN_GALAT_GESER,
      idAnggota,
      arah: arah === "turun" ? "turun" : "naik",
      kunciAksi: kunciBerikutnya,
    };
  }

  let pesanSukses = "";

  try {
    const supabase = await buatKlienSupabaseServer();

    const { data: barisAnggota, error: errorAmbil } = await supabase
      .from("anggota")
      .select("id, nama, jabatan, komisi")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memeriksa anggota: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!barisAnggota) {
      return {
        status: "galat",
        pesan:
          "Anggota tidak ditemukan. Muat ulang halaman untuk melihat daftar terbaru.",
        idAnggota: hasilId.data,
        arah: hasilArah.data,
        kunciAksi: kunciBerikutnya,
      };
    }

    if (
      barisAnggota.jabatan !== "anggota_komisi" ||
      typeof barisAnggota.komisi !== "number"
    ) {
      return {
        status: "galat",
        pesan: "Hanya anggota komisi yang urutannya dapat diatur.",
        idAnggota: hasilId.data,
        arah: hasilArah.data,
        kunciAksi: kunciBerikutnya,
      };
    }

    const nomorKomisi = barisAnggota.komisi as NomorKomisi;
    const labelKomisi = namaKomisi(nomorKomisi);
    const kelompok = await ambilKelompokKomisi(nomorKomisi, supabase);
    const hasilGeser = geserDalamKelompok(
      kelompok,
      hasilId.data,
      hasilArah.data,
    );

    if (hasilGeser.tidakBerubah) {
      const ujung = hasilArah.data === "naik" ? "atas" : "bawah";
      return {
        status: "netral",
        pesan: `${barisAnggota.nama} sudah berada di posisi paling ${ujung} di ${labelKomisi}.`,
        idAnggota: hasilId.data,
        arah: hasilArah.data,
        kunciAksi: kunciBerikutnya,
      };
    }

    const daftarUbah = perubahanUrutan(kelompok, hasilGeser.daftar);
    for (const baris of daftarUbah) {
      const { data: terubah, error: errorUbah } = await supabase
        .from("anggota")
        .update({ urutan: baris.urutan })
        .eq("id", baris.id)
        .select("id");

      if (errorUbah || !terubah || terubah.length === 0) {
        return {
          status: "galat",
          pesan: PESAN_GALAT_GESER,
          idAnggota: hasilId.data,
          arah: hasilArah.data,
          kunciAksi: kunciBerikutnya,
        };
      }
    }

    const posisiBaru =
      hasilGeser.daftar.findIndex((item) => item.id === hasilId.data) + 1;
    pesanSukses = `${barisAnggota.nama} dipindah ke posisi ${posisiBaru} dari ${hasilGeser.daftar.length} di ${labelKomisi}.`;
  } catch (error) {
    unstable_rethrow(error);
    return {
      status: "galat",
      pesan: PESAN_GALAT_GESER,
      idAnggota: hasilId.data,
      arah: hasilArah.data,
      kunciAksi: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_ANGGOTA);

  if (await adalahPermintaanHtmlTanpaJs()) {
    redirect("/admin/anggota?pesan=dipindah");
  }

  return {
    status: "sukses",
    pesan: pesanSukses,
    idAnggota: hasilId.data,
    arah: hasilArah.data,
    kunciAksi: kunciBerikutnya,
  };
}

type HasilCekObjekFoto =
  | { status: "valid" }
  | { status: "galat"; pesan: string };

function ekstrakUkuranFotoDariHeader(res: Response): number | null {
  const contentRange = res.headers.get("content-range");
  if (contentRange) {
    const cocok = /^bytes\s+\d+-\d+\/(\d+)$/i.exec(contentRange.trim());
    if (cocok) {
      const total = Number.parseInt(cocok[1], 10);
      if (Number.isSafeInteger(total) && total >= 0) {
        return total;
      }
    }
  }

  if (res.status === 200) {
    const contentLength = res.headers.get("content-length");
    if (contentLength && /^\d+$/.test(contentLength.trim())) {
      const panjang = Number.parseInt(contentLength.trim(), 10);
      if (Number.isSafeInteger(panjang) && panjang >= 0) {
        return panjang;
      }
    }
  }

  return null;
}

async function bacaDuaBelasBytePertama(res: Response): Promise<Uint8Array> {
  if (!res.body) {
    const buf = new Uint8Array(await res.arrayBuffer());
    return buf.subarray(0, 12);
  }

  const reader = res.body.getReader();
  const hasil = new Uint8Array(12);
  let terisi = 0;

  try {
    while (terisi < 12) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      if (!value || value.byteLength === 0) {
        continue;
      }

      const perlu = Math.min(12 - terisi, value.byteLength);
      hasil.set(value.subarray(0, perlu), terisi);
      terisi += perlu;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  return hasil.subarray(0, terisi);
}

async function periksaMetadataObjekFoto(
  supabase: KlienSupabaseServer,
  pathFoto: string,
): Promise<{ ada: boolean; ukuran: number | null }> {
  const { data: infoData, error: infoError } = await supabase.storage
    .from(BUCKET_FOTO_ANGGOTA)
    .info(pathFoto);

  if (!infoError && infoData) {
    const ukuranLangsung =
      typeof infoData.size === "number" ? infoData.size : null;
    const ukuranMeta =
      typeof infoData.metadata?.size === "number"
        ? infoData.metadata.size
        : null;
    return { ada: true, ukuran: ukuranLangsung ?? ukuranMeta };
  }

  // Cadangan list bila endpoint info tidak tersedia atau mengembalikan galat.
  const { data: daftar, error: listError } = await supabase.storage
    .from(BUCKET_FOTO_ANGGOTA)
    .list("", { limit: 10, search: pathFoto });

  if (listError) {
    throw new Error(
      `Gagal memeriksa keberadaan berkas foto: ${listError.message}`,
      { cause: listError },
    );
  }

  const cocok = (daftar ?? []).find((item) => item.name === pathFoto);
  if (!cocok || cocok.id === null) {
    return { ada: false, ukuran: null };
  }

  const ukuran =
    typeof cocok.metadata?.size === "number" ? cocok.metadata.size : null;
  return { ada: true, ukuran };
}

async function periksaObjekFotoDiStorage(
  supabase: KlienSupabaseServer,
  pathFoto: string,
  urlPublik: string,
): Promise<HasilCekObjekFoto> {
  const { ada, ukuran: ukuranMeta } = await periksaMetadataObjekFoto(
    supabase,
    pathFoto,
  );

  if (!ada) {
    return {
      status: "galat",
      pesan: "Berkas foto tidak ditemukan. Unggah ulang fotonya.",
    };
  }

  if (ukuranMeta !== null && ukuranMeta <= 0) {
    await hapusBerkasFotoAman(supabase, pathFoto);
    return {
      status: "galat",
      pesan: "Berkas foto kosong. Pilih berkas gambar yang valid.",
    };
  }

  if (ukuranMeta !== null && ukuranMeta > BATAS_UKURAN_GAMBAR_BYTES) {
    await hapusBerkasFotoAman(supabase, pathFoto);
    return {
      status: "galat",
      pesan: "Ukuran foto maksimal 2 MB.",
    };
  }

  // Ambil hanya 12 byte pertama lewat header Range untuk memeriksa tanda berkas gambar.
  const res = await fetch(urlPublik, {
    method: "GET",
    headers: { Range: "bytes=0-11" },
    cache: "no-store",
    signal: AbortSignal.timeout(BATAS_WAKTU_CEK_FOTO_MS),
  });

  if (res.status === 404) {
    return {
      status: "galat",
      pesan: "Berkas foto tidak ditemukan. Unggah ulang fotonya.",
    };
  }

  if (res.status === 416) {
    await hapusBerkasFotoAman(supabase, pathFoto);
    return {
      status: "galat",
      pesan: "Format foto harus JPG, PNG, atau WebP.",
    };
  }

  if (res.status !== 206 && res.status !== 200) {
    throw new Error(
      `Gagal membaca awal berkas foto dari Storage (HTTP ${res.status}).`,
    );
  }

  const ukuranHeader = ekstrakUkuranFotoDariHeader(res);
  const ukuranFinal = ukuranMeta ?? ukuranHeader;

  if (ukuranFinal === null || ukuranFinal <= 0) {
    await res.body?.cancel().catch(() => {});
    await hapusBerkasFotoAman(supabase, pathFoto);
    return {
      status: "galat",
      pesan: "Berkas foto kosong. Pilih berkas gambar yang valid.",
    };
  }

  if (ukuranFinal > BATAS_UKURAN_GAMBAR_BYTES) {
    await res.body?.cancel().catch(() => {});
    await hapusBerkasFotoAman(supabase, pathFoto);
    return {
      status: "galat",
      pesan: "Ukuran foto maksimal 2 MB.",
    };
  }

  const awalByte = await bacaDuaBelasBytePertama(res);
  if (!deteksiTipeGambar(awalByte)) {
    await hapusBerkasFotoAman(supabase, pathFoto);
    return {
      status: "galat",
      pesan: "Format foto harus JPG, PNG, atau WebP.",
    };
  }

  return { status: "valid" };
}

export async function mintaIzinUnggahFotoAnggota(
  tipe: TipeGambarDiizinkan,
): Promise<HasilIzinUnggahFoto> {
  await pastikanAdmin();

  if (tipe !== "jpeg" && tipe !== "png" && tipe !== "webp") {
    return { status: "galat", pesan: "Format foto harus JPG, PNG, atau WebP." };
  }

  try {
    const supabase = await buatKlienSupabaseServer();
    const pathBaru = buatNamaBerkasFoto(tipe);

    const { data, error } = await supabase.storage
      .from(BUCKET_FOTO_ANGGOTA)
      .createSignedUploadUrl(pathBaru);

    if (error || !data?.token) {
      return { status: "galat", pesan: PESAN_GALAT_IZIN_FOTO };
    }

    const pathTervalidasi = validasiPathFotoBaru(data.path);
    if (!pathTervalidasi) {
      return { status: "galat", pesan: PESAN_GALAT_IZIN_FOTO };
    }

    return {
      status: "ok",
      path: pathTervalidasi,
      token: data.token,
    };
  } catch (error) {
    unstable_rethrow(error);
    return { status: "galat", pesan: PESAN_GALAT_IZIN_FOTO };
  }
}

export async function simpanKomisiAnggota(
  nomorKomisi: NomorKomisi,
  sebelumnya: StatusFormKomisi,
  formData: FormData,
): Promise<StatusFormKomisi> {
  await pastikanAdmin();

  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;
  const hasilNomor = skemaNomorKomisi.safeParse(nomorKomisi);
  if (!hasilNomor.success) {
    return {
      errorUmum: PESAN_GALAT_UMUM,
      kunciUlang: kunciBerikutnya,
    };
  }

  const komisiValid = hasilNomor.data;
  const muatanMentahTeks = ambilTeksForm(formData, "muatan");
  let muatanJson: unknown;

  try {
    muatanJson = JSON.parse(muatanMentahTeks);
  } catch {
    return {
      errorUmum: PESAN_GALAT_UMUM,
      kunciUlang: kunciBerikutnya,
    };
  }

  const hasilValidasi = skemaUbahKomisi.safeParse(muatanJson);
  if (!hasilValidasi.success) {
    const errorBaris: Record<string, ErrorBarisKomisi> = {};
    let errorUmum: string | undefined;

    const daftarAnggotaMentah =
      muatanJson &&
      typeof muatanJson === "object" &&
      "anggota" in muatanJson &&
      Array.isArray((muatanJson as { anggota?: unknown }).anggota)
        ? (muatanJson as { anggota: unknown[] }).anggota
        : [];

    for (const isu of hasilValidasi.error.issues) {
      if (isu.path[0] === "anggota" && typeof isu.path[1] === "number") {
        const indeks = isu.path[1];
        const entriMentah = daftarAnggotaMentah[indeks];
        const kunci =
          entriMentah &&
          typeof entriMentah === "object" &&
          "kunciLokal" in entriMentah &&
          typeof (entriMentah as { kunciLokal?: unknown }).kunciLokal ===
            "string"
            ? (entriMentah as { kunciLokal: string }).kunciLokal.trim()
            : "";

        if (kunci) {
          const barisGalat = errorBaris[kunci] ?? {};
          const kolom = isu.path[2];
          if (kolom === "nama" && !barisGalat.nama) {
            barisGalat.nama = isu.message;
          } else if (kolom === "fotoBaruPath" && !barisGalat.foto) {
            barisGalat.foto = isu.message;
          } else if (!barisGalat.umum) {
            barisGalat.umum = isu.message;
          }
          errorBaris[kunci] = barisGalat;
          continue;
        }
      }

      if (!errorUmum) {
        errorUmum = isu.message;
      }
    }

    return {
      errorUmum:
        errorUmum ??
        (Object.keys(errorBaris).length > 0
          ? "Periksa kembali isian yang ditandai sebelum menyimpan."
          : PESAN_GALAT_UMUM),
      errorBaris: Object.keys(errorBaris).length > 0 ? errorBaris : undefined,
      kunciUlang: kunciBerikutnya,
    };
  }

  const daftarKirim = hasilValidasi.data.anggota;
  const daftarIdHapus = Array.from(new Set(hasilValidasi.data.idDihapus));
  const setIdHapus = new Set(daftarIdHapus);

  const calonKetuaTetap = daftarKirim.filter(
    (item) => item.komisiTujuan === komisiValid && item.peran === "ketua_komisi",
  );
  if (calonKetuaTetap.length > 1) {
    return {
      errorUmum: `Hanya satu orang yang dapat menjadi Ketua ${namaKomisi(komisiValid)}.`,
      kunciUlang: kunciBerikutnya,
    };
  }

  let gagalHapusBerkasLama = false;

  try {
    const supabase = await buatKlienSupabaseServer();
    const dataSaatIni = await ambilAnggotaKomisiAdmin(komisiValid, supabase);
    const petaLama = new Map<string, Anggota>();
    for (const baris of dataSaatIni.semua) {
      petaLama.set(baris.id, baris);
    }

    for (const item of daftarKirim) {
      if (item.id !== null && !petaLama.has(item.id)) {
        return {
          errorUmum:
            "Data komisi sudah berubah. Muat ulang halaman lalu coba lagi.",
          kunciUlang: kunciBerikutnya,
        };
      }
    }

    for (const idHapus of daftarIdHapus) {
      if (!petaLama.has(idHapus)) {
        return {
          errorUmum:
            "Data komisi sudah berubah. Muat ulang halaman lalu coba lagi.",
          kunciUlang: kunciBerikutnya,
        };
      }
    }

    const urlFotoBaruPerKunci = new Map<string, string>();
    const errorFotoBaris: Record<string, ErrorBarisKomisi> = {};

    for (const item of daftarKirim) {
      if (!item.fotoBaruPath) {
        continue;
      }

      const { data: dataPublik } = supabase.storage
        .from(BUCKET_FOTO_ANGGOTA)
        .getPublicUrl(item.fotoBaruPath);

      const urlPublik = validasiUrlFotoAnggota(dataPublik.publicUrl);
      if (!urlPublik) {
        errorFotoBaris[item.kunciLokal] = {
          foto: "Alamat publik foto hasil unggahan tidak valid.",
        };
        continue;
      }

      const hasilCek = await periksaObjekFotoDiStorage(
        supabase,
        item.fotoBaruPath,
        urlPublik,
      );
      if (hasilCek.status === "galat") {
        errorFotoBaris[item.kunciLokal] = {
          foto: hasilCek.pesan,
        };
        continue;
      }

      urlFotoBaruPerKunci.set(item.kunciLokal, urlPublik);
    }

    if (Object.keys(errorFotoBaris).length > 0) {
      return {
        errorUmum: "Beberapa foto belum valid. Periksa baris yang ditandai.",
        errorBaris: errorFotoBaris,
        kunciUlang: kunciBerikutnya,
      };
    }

    const itemKetuaTetap = calonKetuaTetap[0] ?? null;
    const idKetuaTetap = itemKetuaTetap?.id ?? null;

    // Turunkan ketua lama lebih dulu jika diganti atau dipindah agar tidak pernah ada dua ketua bersamaan.
    for (const barisLama of dataSaatIni.semua) {
      if (
        barisLama.jabatan === "ketua_komisi" &&
        barisLama.id !== idKetuaTetap &&
        !setIdHapus.has(barisLama.id)
      ) {
        const { data: diturunkan, error: errorTurun } = await supabase
          .from("anggota")
          .update({ jabatan: "anggota_komisi" })
          .eq("id", barisLama.id)
          .select("id");

        if (errorTurun || !diturunkan || diturunkan.length === 0) {
          throw new Error(
            `Gagal memperbarui jabatan ketua lama: ${errorTurun?.message ?? "tidak ada baris diperbarui"}`,
            { cause: errorTurun },
          );
        }
      }
    }

    const kandidatHapusPath = new Set<string>();
    const pathDipakai = new Set<string>();

    // Hapus anggota yang ditandai dihapus.
    for (const idHapus of daftarIdHapus) {
      const barisLama = petaLama.get(idHapus);
      const { data: terhapus, error: errorHapus } = await supabase
        .from("anggota")
        .delete()
        .eq("id", idHapus)
        .select("id");

      if (errorHapus || !terhapus || terhapus.length === 0) {
        throw new Error(
          `Gagal menghapus anggota komisi: ${errorHapus?.message ?? "tidak ada baris terhapus"}`,
          { cause: errorHapus },
        );
      }

      const pathLama = ekstrakPathFotoAnggota(barisLama?.foto_url);
      if (pathLama) {
        kandidatHapusPath.add(pathLama);
      }
    }

    // Siapkan urutan berikutnya untuk setiap komisi tujuan yang menerima anggota pindahan.
    const komisiTujuanLain = new Set<NomorKomisi>();
    for (const item of daftarKirim) {
      if (item.komisiTujuan !== komisiValid) {
        komisiTujuanLain.add(item.komisiTujuan);
      }
    }

    const penghitungTujuan = new Map<NomorKomisi, number>();
    for (const tujuan of komisiTujuanLain) {
      const kelompokTujuan = await ambilKelompokKomisi(tujuan, supabase);
      penghitungTujuan.set(tujuan, urutanBerikutnya(kelompokTujuan));
    }

    let urutanLokal = 1;

    const siapkanMuatanBaris = (
      item: (typeof daftarKirim)[number],
      fotoUrlLama: string | null,
    ) => {
      const adalahKetuaTetap =
        item.komisiTujuan === komisiValid && item.peran === "ketua_komisi";
      const jabatanFinal: JabatanAnggota = adalahKetuaTetap
        ? "ketua_komisi"
        : "anggota_komisi";

      let urutanFinal = 0;
      if (jabatanFinal === "anggota_komisi") {
        if (item.komisiTujuan === komisiValid) {
          urutanFinal = urutanLokal;
          urutanLokal += 1;
        } else {
          const berikutnya = penghitungTujuan.get(item.komisiTujuan) ?? 1;
          urutanFinal = berikutnya;
          penghitungTujuan.set(item.komisiTujuan, berikutnya + 1);
        }
      }

      let fotoUrlFinal = fotoUrlLama;
      const urlBaru = urlFotoBaruPerKunci.get(item.kunciLokal);
      if (urlBaru) {
        fotoUrlFinal = urlBaru;
        const pathLama = ekstrakPathFotoAnggota(fotoUrlLama);
        if (pathLama) {
          kandidatHapusPath.add(pathLama);
        }
      } else if (item.hapusFoto) {
        fotoUrlFinal = null;
        const pathLama = ekstrakPathFotoAnggota(fotoUrlLama);
        if (pathLama) {
          kandidatHapusPath.add(pathLama);
        }
      }

      const pathFinal = ekstrakPathFotoAnggota(fotoUrlFinal);
      if (pathFinal) {
        pathDipakai.add(pathFinal);
      }

      return {
        nama: item.nama,
        jabatan: jabatanFinal,
        komisi: item.komisiTujuan,
        foto_url: fotoUrlFinal,
        urutan: urutanFinal,
      };
    };

    for (const item of daftarKirim) {
      if (item.id === null) {
        continue;
      }
      const barisLama = petaLama.get(item.id);
      const fotoUrlLama =
        typeof barisLama?.foto_url === "string" ? barisLama.foto_url : null;
      const muatan = siapkanMuatanBaris(item, fotoUrlLama);

      const { data: diperbarui, error: errorUpdate } = await supabase
        .from("anggota")
        .update(muatan)
        .eq("id", item.id)
        .select("id");

      if (errorUpdate || !diperbarui || diperbarui.length === 0) {
        throw new Error(
          `Gagal memperbarui anggota komisi: ${errorUpdate?.message ?? "tidak ada baris diperbarui"}`,
          { cause: errorUpdate },
        );
      }
    }

    for (const item of daftarKirim) {
      if (item.id !== null) {
        continue;
      }
      const muatan = siapkanMuatanBaris(item, null);

      const { data: tersimpan, error: errorSimpan } = await supabase
        .from("anggota")
        .insert(muatan)
        .select("id");

      if (errorSimpan || !tersimpan || tersimpan.length === 0) {
        throw new Error(
          `Gagal menambahkan anggota komisi: ${errorSimpan?.message ?? "tidak ada baris tersimpan"}`,
          { cause: errorSimpan },
        );
      }
    }

    for (const pathLama of kandidatHapusPath) {
      if (pathDipakai.has(pathLama)) {
        continue;
      }
      const terhapus = await hapusBerkasFotoAman(supabase, pathLama);
      if (!terhapus) {
        gagalHapusBerkasLama = true;
      }
    }

    await rapikanKelompokKomisiAman(supabase, komisiValid);
    for (const tujuan of komisiTujuanLain) {
      await rapikanKelompokKomisiAman(supabase, tujuan);
    }
  } catch (error) {
    unstable_rethrow(error);
    return {
      errorUmum: PESAN_GALAT_UMUM,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_ANGGOTA);
  redirect(
    gagalHapusBerkasLama
      ? `/admin/anggota?pesan=komisi-diperbarui&komisi=${komisiValid}&peringatan=berkas-lama`
      : `/admin/anggota?pesan=komisi-diperbarui&komisi=${komisiValid}`,
  );
}
