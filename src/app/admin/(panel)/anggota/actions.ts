"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { namaKomisi } from "@/content/komisi";
import { pastikanAdmin } from "@/lib/auth";
import { ekstrakPathFotoAnggota, validasiUrlFotoAnggota } from "@/lib/berkas";
import {
  ambilKelompokKomisi,
  cekPosisiTunggal,
} from "@/lib/data/admin-anggota";
import { TAG_CACHE_ANGGOTA } from "@/lib/data/anggota";
import {
  BATAS_UKURAN_GAMBAR_BYTES,
  BUCKET_FOTO_ANGGOTA,
  deteksiTipeGambar,
  ekstensiDariTipeGambar,
  mimeDariTipeGambar,
  type TipeGambarDiizinkan,
} from "@/lib/gambar-unggah";
import { labelJabatan } from "@/lib/label";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import type { JabatanAnggota, NomorKomisi } from "@/lib/tipe";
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
  skemaUuid,
} from "@/lib/validasi/anggota";

const PESAN_GALAT_UMUM = "Tidak dapat menyimpan saat ini. Coba lagi nanti.";
const PESAN_GALAT_HAPUS = "Tidak dapat menghapus saat ini. Coba lagi nanti.";
const PESAN_GALAT_GESER =
  "Tidak dapat mengubah urutan saat ini. Coba lagi nanti.";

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
