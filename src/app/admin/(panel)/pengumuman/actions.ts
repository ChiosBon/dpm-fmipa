"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { pastikanAdmin } from "@/lib/auth";
import {
  ekstrakPathGambarPengumuman,
  validasiUrlGambarPengumuman,
} from "@/lib/berkas";
import { TAG_CACHE_PENGUMUMAN } from "@/lib/data/pengumuman";
import {
  BATAS_UKURAN_GAMBAR_BYTES,
  BUCKET_GAMBAR_PENGUMUMAN,
  deteksiTipeGambar,
  ekstensiDariTipeGambar,
  mimeDariTipeGambar,
  type TipeGambarDiizinkan,
} from "@/lib/gambar-unggah";
import { adalahErrorUnikPostgres, buatSlugUnik } from "@/lib/slug";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import { skemaPengumuman, skemaUuid } from "@/lib/validasi/pengumuman";

const PESAN_GALAT_UMUM = "Tidak dapat menyimpan saat ini. Coba lagi nanti.";
const PESAN_GALAT_HAPUS = "Tidak dapat menghapus saat ini. Coba lagi nanti.";
const MAKS_ULANG_SLUG = 5;

export interface StatusHapusPengumuman {
  errorUmum?: string;
}

export interface NilaiFormPengumuman {
  judul: string;
  tanggal: string;
  isi: string;
  hapusGambar?: boolean;
}

export interface ErrorFieldPengumuman {
  judul?: string;
  tanggal?: string;
  isi?: string;
  gambar?: string;
}

export interface StatusFormPengumuman {
  errorUmum?: string;
  errorField?: ErrorFieldPengumuman;
  nilai?: NilaiFormPengumuman;
  kunciUlang?: number;
}

type HasilPemeriksaanGambar =
  | { status: "kosong" }
  | { status: "valid"; bytes: Uint8Array; tipe: TipeGambarDiizinkan }
  | { status: "galat"; pesan: string };

function ambilTeksForm(formData: FormData, nama: string): string {
  const nilai = formData.get(nama);
  return typeof nilai === "string" ? nilai : "";
}

async function periksaBerkasGambar(
  nilai: FormDataEntryValue | null,
): Promise<HasilPemeriksaanGambar> {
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
      pesan: "Berkas gambar kosong. Pilih berkas gambar yang valid.",
    };
  }

  if (nilai.size > BATAS_UKURAN_GAMBAR_BYTES) {
    return {
      status: "galat",
      pesan: "Ukuran gambar maksimal 2 MB.",
    };
  }

  const bytes = new Uint8Array(await nilai.arrayBuffer());
  if (bytes.byteLength === 0) {
    return {
      status: "galat",
      pesan: "Berkas gambar kosong. Pilih berkas gambar yang valid.",
    };
  }

  if (bytes.byteLength > BATAS_UKURAN_GAMBAR_BYTES) {
    return {
      status: "galat",
      pesan: "Ukuran gambar maksimal 2 MB.",
    };
  }

  const tipe = deteksiTipeGambar(bytes);
  if (!tipe) {
    return {
      status: "galat",
      pesan: "Format gambar harus JPG, PNG, atau WebP.",
    };
  }

  return { status: "valid", bytes, tipe };
}

async function unggahGambarBaru(
  supabase: Awaited<ReturnType<typeof buatKlienSupabaseServer>>,
  bytes: Uint8Array,
  tipe: TipeGambarDiizinkan,
): Promise<{ namaBerkas: string; urlPublik: string }> {
  const namaBerkas = `${randomUUID()}.${ekstensiDariTipeGambar(tipe)}`;
  const { error: errorUnggah } = await supabase.storage
    .from(BUCKET_GAMBAR_PENGUMUMAN)
    .upload(namaBerkas, bytes, {
      contentType: mimeDariTipeGambar(tipe),
      upsert: false,
    });

  if (errorUnggah) {
    throw new Error(`Gagal mengunggah gambar: ${errorUnggah.message}`, {
      cause: errorUnggah,
    });
  }

  const { data: dataPublik } = supabase.storage
    .from(BUCKET_GAMBAR_PENGUMUMAN)
    .getPublicUrl(namaBerkas);

  const urlPublik = validasiUrlGambarPengumuman(dataPublik.publicUrl);
  if (!urlPublik) {
    await hapusBerkasStorageAman(supabase, namaBerkas);
    throw new Error("Alamat publik gambar hasil unggahan tidak valid.");
  }

  return { namaBerkas, urlPublik };
}

async function hapusBerkasStorageAman(
  supabase: Awaited<ReturnType<typeof buatKlienSupabaseServer>>,
  namaBerkas: string,
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_GAMBAR_PENGUMUMAN)
      .remove([namaBerkas]);
    return !error;
  } catch {
    return false;
  }
}

export async function buatPengumuman(
  sebelumnya: StatusFormPengumuman,
  formData: FormData,
): Promise<StatusFormPengumuman> {
  await pastikanAdmin();

  const judulMentah = ambilTeksForm(formData, "judul");
  const tanggalMentah = ambilTeksForm(formData, "tanggal");
  const isiMentah = ambilTeksForm(formData, "isi");

  const nilaiDikembalikan: NilaiFormPengumuman = {
    judul: judulMentah,
    tanggal: tanggalMentah,
    isi: isiMentah,
  };
  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;

  const hasilValidasi = skemaPengumuman.safeParse({
    judul: judulMentah,
    tanggal: tanggalMentah,
    isi: isiMentah,
  });
  const hasilGambar = await periksaBerkasGambar(formData.get("gambar"));

  const errorField: ErrorFieldPengumuman = {};
  if (!hasilValidasi.success) {
    for (const isu of hasilValidasi.error.issues) {
      const kolom = isu.path[0];
      if (kolom === "judul" && !errorField.judul) {
        errorField.judul = isu.message;
      } else if (kolom === "tanggal" && !errorField.tanggal) {
        errorField.tanggal = isu.message;
      } else if (kolom === "isi" && !errorField.isi) {
        errorField.isi = isu.message;
      }
    }
  }

  if (hasilGambar.status === "galat") {
    errorField.gambar = hasilGambar.pesan;
  }

  if (Object.keys(errorField).length > 0 || !hasilValidasi.success) {
    return {
      errorField,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  let namaBerkasBaru: string | null = null;
  let supabase: Awaited<ReturnType<typeof buatKlienSupabaseServer>> | null =
    null;

  try {
    supabase = await buatKlienSupabaseServer();

    let gambarUrl: string | null = null;
    if (hasilGambar.status === "valid") {
      const hasilUnggah = await unggahGambarBaru(
        supabase,
        hasilGambar.bytes,
        hasilGambar.tipe,
      );
      namaBerkasBaru = hasilUnggah.namaBerkas;
      gambarUrl = hasilUnggah.urlPublik;
    }

    let tersimpan = false;
    for (let percobaan = 0; percobaan < MAKS_ULANG_SLUG; percobaan += 1) {
      const slug = await buatSlugUnik(
        supabase,
        hasilValidasi.data.judul,
        percobaan === 0 ? 1 : percobaan + 1,
      );

      const { error: errorSimpan } = await supabase.from("pengumuman").insert({
        judul: hasilValidasi.data.judul,
        slug,
        tanggal: hasilValidasi.data.tanggal,
        isi: hasilValidasi.data.isi,
        gambar_url: gambarUrl,
      });

      if (!errorSimpan) {
        tersimpan = true;
        break;
      }

      if (!adalahErrorUnikPostgres(errorSimpan)) {
        throw new Error(`Gagal menyimpan pengumuman: ${errorSimpan.message}`, {
          cause: errorSimpan,
        });
      }
    }

    if (!tersimpan) {
      throw new Error("Gagal membuat slug unik setelah beberapa percobaan.");
    }
  } catch (error) {
    unstable_rethrow(error);

    if (supabase && namaBerkasBaru) {
      await hapusBerkasStorageAman(supabase, namaBerkasBaru);
    }

    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_PENGUMUMAN);
  redirect("/admin/pengumuman?pesan=dibuat");
}

export async function perbaruiPengumuman(
  idPengumuman: string,
  sebelumnya: StatusFormPengumuman,
  formData: FormData,
): Promise<StatusFormPengumuman> {
  await pastikanAdmin();

  const judulMentah = ambilTeksForm(formData, "judul");
  const tanggalMentah = ambilTeksForm(formData, "tanggal");
  const isiMentah = ambilTeksForm(formData, "isi");
  const hapusGambar = formData.get("hapus_gambar") === "on";

  const nilaiDikembalikan: NilaiFormPengumuman = {
    judul: judulMentah,
    tanggal: tanggalMentah,
    isi: isiMentah,
    hapusGambar,
  };
  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;

  const hasilId = skemaUuid.safeParse(idPengumuman);
  if (!hasilId.success) {
    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  const hasilValidasi = skemaPengumuman.safeParse({
    judul: judulMentah,
    tanggal: tanggalMentah,
    isi: isiMentah,
  });
  const hasilGambar = await periksaBerkasGambar(formData.get("gambar"));

  const errorField: ErrorFieldPengumuman = {};
  if (!hasilValidasi.success) {
    for (const isu of hasilValidasi.error.issues) {
      const kolom = isu.path[0];
      if (kolom === "judul" && !errorField.judul) {
        errorField.judul = isu.message;
      } else if (kolom === "tanggal" && !errorField.tanggal) {
        errorField.tanggal = isu.message;
      } else if (kolom === "isi" && !errorField.isi) {
        errorField.isi = isu.message;
      }
    }
  }

  if (hasilGambar.status === "galat") {
    errorField.gambar = hasilGambar.pesan;
  }

  if (Object.keys(errorField).length > 0 || !hasilValidasi.success) {
    return {
      errorField,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  let namaBerkasBaru: string | null = null;
  let gagalHapusBerkasLama = false;
  let supabase: Awaited<ReturnType<typeof buatKlienSupabaseServer>> | null =
    null;

  try {
    supabase = await buatKlienSupabaseServer();

    const { data: dataLama, error: errorAmbil } = await supabase
      .from("pengumuman")
      .select("id, gambar_url")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memuat data pengumuman: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!dataLama) {
      return {
        errorUmum: "Pengumuman tidak ditemukan.",
        nilai: nilaiDikembalikan,
        kunciUlang: kunciBerikutnya,
      };
    }

    const gambarUrlLama =
      typeof dataLama.gambar_url === "string" ? dataLama.gambar_url : null;
    let gambarUrlBaru: string | null = gambarUrlLama;
    let perluHapusLama = false;

    if (hasilGambar.status === "valid") {
      const hasilUnggah = await unggahGambarBaru(
        supabase,
        hasilGambar.bytes,
        hasilGambar.tipe,
      );
      namaBerkasBaru = hasilUnggah.namaBerkas;
      gambarUrlBaru = hasilUnggah.urlPublik;
      perluHapusLama = Boolean(gambarUrlLama);
    } else if (hapusGambar) {
      gambarUrlBaru = null;
      perluHapusLama = Boolean(gambarUrlLama);
    }

    // Kolom slug tidak ikut diperbarui agar tautan publik yang sudah terbit tetap stabil.
    const { error: errorUpdate } = await supabase
      .from("pengumuman")
      .update({
        judul: hasilValidasi.data.judul,
        tanggal: hasilValidasi.data.tanggal,
        isi: hasilValidasi.data.isi,
        gambar_url: gambarUrlBaru,
      })
      .eq("id", hasilId.data);

    if (errorUpdate) {
      throw new Error(`Gagal memperbarui pengumuman: ${errorUpdate.message}`, {
        cause: errorUpdate,
      });
    }

    if (perluHapusLama) {
      const pathLama = ekstrakPathGambarPengumuman(gambarUrlLama);
      if (pathLama && pathLama !== namaBerkasBaru) {
        const terhapus = await hapusBerkasStorageAman(supabase, pathLama);
        if (!terhapus) {
          gagalHapusBerkasLama = true;
        }
      }
    }
  } catch (error) {
    unstable_rethrow(error);

    if (supabase && namaBerkasBaru) {
      await hapusBerkasStorageAman(supabase, namaBerkasBaru);
    }

    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_PENGUMUMAN);
  redirect(
    gagalHapusBerkasLama
      ? "/admin/pengumuman?pesan=diperbarui&peringatan=berkas-lama"
      : "/admin/pengumuman?pesan=diperbarui",
  );
}

export async function hapusPengumuman(
  idPengumuman: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _sebelumnya: StatusHapusPengumuman,
): Promise<StatusHapusPengumuman> {
  await pastikanAdmin();

  const hasilId = skemaUuid.safeParse(idPengumuman);
  if (!hasilId.success) {
    return { errorUmum: PESAN_GALAT_HAPUS };
  }

  let tidakDitemukan = false;
  let gagalHapusBerkas = false;

  try {
    const supabase = await buatKlienSupabaseServer();

    const { data: dataLama, error: errorAmbil } = await supabase
      .from("pengumuman")
      .select("id, gambar_url")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memeriksa pengumuman: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!dataLama) {
      tidakDitemukan = true;
    } else {
      // Minta baris terhapus dikembalikan karena RLS yang menolak delete hanya menghasilkan 0 baris tanpa error.
      const { data: terhapus, error: errorHapus } = await supabase
        .from("pengumuman")
        .delete()
        .eq("id", hasilId.data)
        .select("id");

      if (errorHapus) {
        throw new Error(`Gagal menghapus pengumuman: ${errorHapus.message}`, {
          cause: errorHapus,
        });
      }

      if (!terhapus || terhapus.length === 0) {
        return { errorUmum: PESAN_GALAT_HAPUS };
      }

      const gambarUrlLama =
        typeof dataLama.gambar_url === "string" ? dataLama.gambar_url : null;
      if (gambarUrlLama) {
        const pathLama = ekstrakPathGambarPengumuman(gambarUrlLama);
        if (pathLama) {
          const terhapusBerkas = await hapusBerkasStorageAman(
            supabase,
            pathLama,
          );
          if (!terhapusBerkas) {
            gagalHapusBerkas = true;
          }
        }
      }
    }
  } catch (error) {
    unstable_rethrow(error);
    return { errorUmum: PESAN_GALAT_HAPUS };
  }

  if (tidakDitemukan) {
    redirect("/admin/pengumuman?pesan=tidak-ditemukan");
  }

  updateTag(TAG_CACHE_PENGUMUMAN);
  redirect(
    gagalHapusBerkas
      ? "/admin/pengumuman?pesan=dihapus&peringatan=berkas-hapus"
      : "/admin/pengumuman?pesan=dihapus",
  );
}
