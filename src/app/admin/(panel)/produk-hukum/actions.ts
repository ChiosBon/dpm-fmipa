"use server";

import { updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { pastikanAdmin } from "@/lib/auth";
import {
  buatUrlPublikDokumenHukum,
  ekstrakPathDokumenHukum,
} from "@/lib/berkas";
import { jumlahBarisPemakaiBerkas } from "@/lib/data/admin-produk-hukum";
import { TAG_CACHE_PRODUK_HUKUM } from "@/lib/data/produk-hukum";
import {
  adalahPdf,
  BATAS_UKURAN_PDF_BYTES,
  BUCKET_DOKUMEN_HUKUM,
  buatNamaBerkasPdf,
  validasiPathBerkasBaru,
} from "@/lib/dokumen-unggah";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import { skemaProdukHukum, skemaUuid } from "@/lib/validasi/produk-hukum";

const PESAN_GALAT_IZIN = "Tidak dapat menyiapkan unggahan. Coba lagi nanti.";
const PESAN_GALAT_UMUM = "Tidak dapat menyimpan saat ini. Coba lagi nanti.";
const PESAN_GALAT_HAPUS = "Tidak dapat menghapus saat ini. Coba lagi nanti.";
const BATAS_WAKTU_CEK_PDF_MS = 10_000;

export type HasilIzinUnggahPdf =
  | { status: "ok"; path: string; token: string }
  | { status: "galat"; pesan: string };

export interface StatusHapusProdukHukum {
  errorUmum?: string;
}

export interface NilaiFormProdukHukum {
  judul: string;
  nomor: string;
  jenis: string;
  tahun: string;
  berkasPath: string;
}

export interface ErrorFieldProdukHukum {
  judul?: string;
  nomor?: string;
  jenis?: string;
  tahun?: string;
  berkas?: string;
}

export interface StatusFormProdukHukum {
  errorUmum?: string;
  errorField?: ErrorFieldProdukHukum;
  nilai?: NilaiFormProdukHukum;
  hapusBerkasTersimpan?: boolean;
  kunciUlang?: number;
}

type KlienSupabaseServer = Awaited<ReturnType<typeof buatKlienSupabaseServer>>;

type HasilCekObjekPdf =
  | { status: "valid" }
  | { status: "galat"; pesan: string; berkasDihapus: boolean };

function ambilTeksForm(formData: FormData, nama: string): string {
  const nilai = formData.get(nama);
  return typeof nilai === "string" ? nilai : "";
}

async function hapusBerkasDokumenAman(
  supabase: KlienSupabaseServer,
  pathBerkas: string,
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_DOKUMEN_HUKUM)
      .remove([pathBerkas]);
    return !error;
  } catch {
    return false;
  }
}

function ekstrakUkuranDariHeader(res: Response): number | null {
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

async function bacaLimaBytePertama(res: Response): Promise<Uint8Array> {
  if (!res.body) {
    const buf = new Uint8Array(await res.arrayBuffer());
    return buf.subarray(0, 5);
  }

  const reader = res.body.getReader();
  const hasil = new Uint8Array(5);
  let terisi = 0;

  try {
    while (terisi < 5) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      if (!value || value.byteLength === 0) {
        continue;
      }

      const perlu = Math.min(5 - terisi, value.byteLength);
      hasil.set(value.subarray(0, perlu), terisi);
      terisi += perlu;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  return hasil.subarray(0, terisi);
}

async function periksaMetadataObjek(
  supabase: KlienSupabaseServer,
  pathBerkas: string,
): Promise<{ ada: boolean; ukuran: number | null }> {
  const { data: infoData, error: infoError } = await supabase.storage
    .from(BUCKET_DOKUMEN_HUKUM)
    .info(pathBerkas);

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
    .from(BUCKET_DOKUMEN_HUKUM)
    .list("", { limit: 10, search: pathBerkas });

  if (listError) {
    throw new Error(
      `Gagal memeriksa keberadaan berkas PDF: ${listError.message}`,
      { cause: listError },
    );
  }

  const cocok = (daftar ?? []).find((item) => item.name === pathBerkas);
  if (!cocok || cocok.id === null) {
    return { ada: false, ukuran: null };
  }

  const ukuran =
    typeof cocok.metadata?.size === "number" ? cocok.metadata.size : null;
  return { ada: true, ukuran };
}

async function periksaObjekPdfDiStorage(
  supabase: KlienSupabaseServer,
  pathBerkas: string,
  urlPublik: string,
): Promise<HasilCekObjekPdf> {
  const { ada, ukuran: ukuranMeta } = await periksaMetadataObjek(
    supabase,
    pathBerkas,
  );

  if (!ada) {
    return {
      status: "galat",
      pesan: "Berkas PDF tidak ditemukan di penyimpanan. Unggah ulang berkasnya.",
      berkasDihapus: true,
    };
  }

  if (ukuranMeta !== null && ukuranMeta <= 0) {
    await hapusBerkasDokumenAman(supabase, pathBerkas);
    return {
      status: "galat",
      pesan: "Berkas bukan PDF yang sah.",
      berkasDihapus: true,
    };
  }

  if (ukuranMeta !== null && ukuranMeta > BATAS_UKURAN_PDF_BYTES) {
    await hapusBerkasDokumenAman(supabase, pathBerkas);
    return {
      status: "galat",
      pesan: "Ukuran berkas melebihi 10 MB.",
      berkasDihapus: true,
    };
  }

  // Ambil hanya 5 byte pertama lewat header Range agar berkas besar tidak dimuat utuh ke memori fungsi.
  const res = await fetch(urlPublik, {
    method: "GET",
    headers: { Range: "bytes=0-4" },
    cache: "no-store",
    signal: AbortSignal.timeout(BATAS_WAKTU_CEK_PDF_MS),
  });

  if (res.status === 404) {
    return {
      status: "galat",
      pesan: "Berkas PDF tidak ditemukan di penyimpanan. Unggah ulang berkasnya.",
      berkasDihapus: true,
    };
  }

  if (res.status === 416) {
    await hapusBerkasDokumenAman(supabase, pathBerkas);
    return {
      status: "galat",
      pesan: "Berkas bukan PDF yang sah.",
      berkasDihapus: true,
    };
  }

  if (res.status !== 206 && res.status !== 200) {
    throw new Error(
      `Gagal membaca awal berkas PDF dari Storage (HTTP ${res.status}).`,
    );
  }

  const ukuranHeader = ekstrakUkuranDariHeader(res);
  const ukuranFinal = ukuranMeta ?? ukuranHeader;

  if (ukuranFinal === null || ukuranFinal <= 0) {
    await res.body?.cancel().catch(() => {});
    await hapusBerkasDokumenAman(supabase, pathBerkas);
    return {
      status: "galat",
      pesan: "Berkas bukan PDF yang sah.",
      berkasDihapus: true,
    };
  }

  if (ukuranFinal > BATAS_UKURAN_PDF_BYTES) {
    await res.body?.cancel().catch(() => {});
    await hapusBerkasDokumenAman(supabase, pathBerkas);
    return {
      status: "galat",
      pesan: "Ukuran berkas melebihi 10 MB.",
      berkasDihapus: true,
    };
  }

  const limaByte = await bacaLimaBytePertama(res);
  if (!adalahPdf(limaByte)) {
    await hapusBerkasDokumenAman(supabase, pathBerkas);
    return {
      status: "galat",
      pesan: "Berkas bukan PDF yang sah.",
      berkasDihapus: true,
    };
  }

  return { status: "valid" };
}

function kumpulkanErrorField(
  hasilValidasi: ReturnType<typeof skemaProdukHukum.safeParse>,
): ErrorFieldProdukHukum {
  const errorField: ErrorFieldProdukHukum = {};
  if (!hasilValidasi.success) {
    for (const isu of hasilValidasi.error.issues) {
      const kolom = isu.path[0];
      if (kolom === "judul" && !errorField.judul) {
        errorField.judul = isu.message;
      } else if (kolom === "nomor" && !errorField.nomor) {
        errorField.nomor = isu.message;
      } else if (kolom === "jenis" && !errorField.jenis) {
        errorField.jenis = isu.message;
      } else if (kolom === "tahun" && !errorField.tahun) {
        errorField.tahun = isu.message;
      } else if (kolom === "berkasPath" && !errorField.berkas) {
        errorField.berkas = isu.message;
      }
    }
  }
  return errorField;
}

export async function mintaIzinUnggahPdf(): Promise<HasilIzinUnggahPdf> {
  await pastikanAdmin();

  try {
    const supabase = await buatKlienSupabaseServer();
    const pathBaru = buatNamaBerkasPdf();

    const { data, error } = await supabase.storage
      .from(BUCKET_DOKUMEN_HUKUM)
      .createSignedUploadUrl(pathBaru);

    if (error || !data?.token) {
      return { status: "galat", pesan: PESAN_GALAT_IZIN };
    }

    const pathTervalidasi = validasiPathBerkasBaru(data.path);
    if (!pathTervalidasi) {
      return { status: "galat", pesan: PESAN_GALAT_IZIN };
    }

    return {
      status: "ok",
      path: pathTervalidasi,
      token: data.token,
    };
  } catch (error) {
    unstable_rethrow(error);
    return { status: "galat", pesan: PESAN_GALAT_IZIN };
  }
}

export async function buatProdukHukum(
  sebelumnya: StatusFormProdukHukum,
  formData: FormData,
): Promise<StatusFormProdukHukum> {
  await pastikanAdmin();

  const judulMentah = ambilTeksForm(formData, "judul");
  const nomorMentah = ambilTeksForm(formData, "nomor");
  const jenisMentah = ambilTeksForm(formData, "jenis");
  const tahunMentah = ambilTeksForm(formData, "tahun");
  const berkasPathMentah = ambilTeksForm(formData, "berkasPath");

  const nilaiDikembalikan: NilaiFormProdukHukum = {
    judul: judulMentah,
    nomor: nomorMentah,
    jenis: jenisMentah,
    tahun: tahunMentah,
    berkasPath: berkasPathMentah,
  };
  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;

  const hasilValidasi = skemaProdukHukum.safeParse({
    judul: judulMentah,
    nomor: nomorMentah,
    jenis: jenisMentah,
    tahun: tahunMentah,
    berkasPath: berkasPathMentah,
  });

  const errorField = kumpulkanErrorField(hasilValidasi);
  if (
    hasilValidasi.success &&
    !hasilValidasi.data.berkasPath &&
    !errorField.berkas
  ) {
    errorField.berkas = "Berkas PDF wajib diunggah.";
  } else if (!hasilValidasi.success && !berkasPathMentah && !errorField.berkas) {
    errorField.berkas = "Berkas PDF wajib diunggah.";
  }

  if (Object.keys(errorField).length > 0 || !hasilValidasi.success) {
    return {
      errorField,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  const berkasPath = hasilValidasi.data.berkasPath;
  if (!berkasPath) {
    return {
      errorField: { berkas: "Berkas PDF wajib diunggah." },
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  const urlPublik = buatUrlPublikDokumenHukum(berkasPath);
  if (!urlPublik) {
    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  let supabase: KlienSupabaseServer | null = null;
  let objekBaruSiapSimpan = false;

  try {
    supabase = await buatKlienSupabaseServer();

    const jumlahPemakai = await jumlahBarisPemakaiBerkas(
      urlPublik,
      undefined,
      supabase,
    );
    if (jumlahPemakai > 0) {
      return {
        errorField: {
          berkas:
            "Berkas ini sudah dipakai produk hukum lain. Unggah ulang berkas PDF baru.",
        },
        nilai: { ...nilaiDikembalikan, berkasPath: "" },
        hapusBerkasTersimpan: true,
        kunciUlang: kunciBerikutnya,
      };
    }

    const hasilCekPdf = await periksaObjekPdfDiStorage(
      supabase,
      berkasPath,
      urlPublik,
    );
    if (hasilCekPdf.status === "galat") {
      return {
        errorField: { berkas: hasilCekPdf.pesan },
        nilai: hasilCekPdf.berkasDihapus
          ? { ...nilaiDikembalikan, berkasPath: "" }
          : nilaiDikembalikan,
        hapusBerkasTersimpan: hasilCekPdf.berkasDihapus,
        kunciUlang: kunciBerikutnya,
      };
    }

    objekBaruSiapSimpan = true;

    const { data: tersimpan, error: errorSimpan } = await supabase
      .from("produk_hukum")
      .insert({
        judul: hasilValidasi.data.judul,
        nomor: hasilValidasi.data.nomor,
        jenis: hasilValidasi.data.jenis,
        tahun: hasilValidasi.data.tahun,
        file_url: urlPublik,
      })
      .select("id");

    if (errorSimpan || !tersimpan || tersimpan.length === 0) {
      throw new Error(
        `Gagal menyimpan produk hukum: ${errorSimpan?.message ?? "tidak ada baris tersimpan"}`,
        { cause: errorSimpan },
      );
    }
  } catch (error) {
    unstable_rethrow(error);

    let dibersihkan = false;
    if (supabase && objekBaruSiapSimpan) {
      dibersihkan = await hapusBerkasDokumenAman(supabase, berkasPath);
    }

    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: dibersihkan
        ? { ...nilaiDikembalikan, berkasPath: "" }
        : nilaiDikembalikan,
      hapusBerkasTersimpan: dibersihkan,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_PRODUK_HUKUM);
  redirect("/admin/produk-hukum?pesan=dibuat");
}

export async function perbaruiProdukHukum(
  idProdukHukum: string,
  sebelumnya: StatusFormProdukHukum,
  formData: FormData,
): Promise<StatusFormProdukHukum> {
  await pastikanAdmin();

  const judulMentah = ambilTeksForm(formData, "judul");
  const nomorMentah = ambilTeksForm(formData, "nomor");
  const jenisMentah = ambilTeksForm(formData, "jenis");
  const tahunMentah = ambilTeksForm(formData, "tahun");
  const berkasPathMentah = ambilTeksForm(formData, "berkasPath");

  const nilaiDikembalikan: NilaiFormProdukHukum = {
    judul: judulMentah,
    nomor: nomorMentah,
    jenis: jenisMentah,
    tahun: tahunMentah,
    berkasPath: berkasPathMentah,
  };
  const kunciBerikutnya = (sebelumnya.kunciUlang ?? 0) + 1;

  const hasilId = skemaUuid.safeParse(idProdukHukum);
  if (!hasilId.success) {
    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  const hasilValidasi = skemaProdukHukum.safeParse({
    judul: judulMentah,
    nomor: nomorMentah,
    jenis: jenisMentah,
    tahun: tahunMentah,
    berkasPath: berkasPathMentah,
  });

  const errorField = kumpulkanErrorField(hasilValidasi);
  if (Object.keys(errorField).length > 0 || !hasilValidasi.success) {
    return {
      errorField,
      nilai: nilaiDikembalikan,
      kunciUlang: kunciBerikutnya,
    };
  }

  const berkasPathBaru = hasilValidasi.data.berkasPath;
  let urlPublikBaru: string | null = null;
  if (berkasPathBaru) {
    urlPublikBaru = buatUrlPublikDokumenHukum(berkasPathBaru);
    if (!urlPublikBaru) {
      return {
        errorUmum: PESAN_GALAT_UMUM,
        nilai: nilaiDikembalikan,
        kunciUlang: kunciBerikutnya,
      };
    }
  }

  let supabase: KlienSupabaseServer | null = null;
  let objekBaruSiapSimpan = false;
  let gagalHapusBerkasLama = false;

  try {
    supabase = await buatKlienSupabaseServer();

    const { data: dataLama, error: errorAmbil } = await supabase
      .from("produk_hukum")
      .select("id, file_url")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memuat produk hukum: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!dataLama) {
      return {
        errorUmum: "Produk hukum tidak ditemukan.",
        nilai: nilaiDikembalikan,
        kunciUlang: kunciBerikutnya,
      };
    }

    const fileUrlLama =
      typeof dataLama.file_url === "string" ? dataLama.file_url : "";
    let fileUrlFinal = fileUrlLama;

    if (berkasPathBaru && urlPublikBaru) {
      const jumlahPemakai = await jumlahBarisPemakaiBerkas(
        urlPublikBaru,
        undefined,
        supabase,
      );
      if (jumlahPemakai > 0) {
        return {
          errorField: {
            berkas:
              "Berkas ini sudah dipakai produk hukum lain. Unggah ulang berkas PDF baru.",
          },
          nilai: { ...nilaiDikembalikan, berkasPath: "" },
          hapusBerkasTersimpan: true,
          kunciUlang: kunciBerikutnya,
        };
      }

      const hasilCekPdf = await periksaObjekPdfDiStorage(
        supabase,
        berkasPathBaru,
        urlPublikBaru,
      );
      if (hasilCekPdf.status === "galat") {
        return {
          errorField: { berkas: hasilCekPdf.pesan },
          nilai: hasilCekPdf.berkasDihapus
            ? { ...nilaiDikembalikan, berkasPath: "" }
            : nilaiDikembalikan,
          hapusBerkasTersimpan: hasilCekPdf.berkasDihapus,
          kunciUlang: kunciBerikutnya,
        };
      }

      objekBaruSiapSimpan = true;
      fileUrlFinal = urlPublikBaru;
    }

    const { data: diperbarui, error: errorUpdate } = await supabase
      .from("produk_hukum")
      .update({
        judul: hasilValidasi.data.judul,
        nomor: hasilValidasi.data.nomor,
        jenis: hasilValidasi.data.jenis,
        tahun: hasilValidasi.data.tahun,
        file_url: fileUrlFinal,
      })
      .eq("id", hasilId.data)
      .select("id");

    if (errorUpdate || !diperbarui || diperbarui.length === 0) {
      throw new Error(
        `Gagal memperbarui produk hukum: ${errorUpdate?.message ?? "tidak ada baris diperbarui"}`,
        { cause: errorUpdate },
      );
    }

    // Hapus berkas lama hanya setelah database diperbarui dan hanya bila tidak dipakai baris lain.
    if (berkasPathBaru && fileUrlLama && fileUrlLama !== fileUrlFinal) {
      const pathLama = ekstrakPathDokumenHukum(fileUrlLama);
      if (pathLama && pathLama !== berkasPathBaru) {
        try {
          const pemakaiLain = await jumlahBarisPemakaiBerkas(
            fileUrlLama,
            hasilId.data,
            supabase,
          );
          if (pemakaiLain === 0) {
            const terhapus = await hapusBerkasDokumenAman(supabase, pathLama);
            if (!terhapus) {
              gagalHapusBerkasLama = true;
            }
          }
        } catch {
          gagalHapusBerkasLama = true;
        }
      }
    }
  } catch (error) {
    unstable_rethrow(error);

    let dibersihkan = false;
    if (supabase && berkasPathBaru && objekBaruSiapSimpan) {
      dibersihkan = await hapusBerkasDokumenAman(supabase, berkasPathBaru);
    }

    return {
      errorUmum: PESAN_GALAT_UMUM,
      nilai: dibersihkan
        ? { ...nilaiDikembalikan, berkasPath: "" }
        : nilaiDikembalikan,
      hapusBerkasTersimpan: dibersihkan,
      kunciUlang: kunciBerikutnya,
    };
  }

  updateTag(TAG_CACHE_PRODUK_HUKUM);
  redirect(
    gagalHapusBerkasLama
      ? "/admin/produk-hukum?pesan=diperbarui&peringatan=berkas-lama"
      : "/admin/produk-hukum?pesan=diperbarui",
  );
}

export async function hapusProdukHukum(
  idProdukHukum: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _sebelumnya: StatusHapusProdukHukum,
): Promise<StatusHapusProdukHukum> {
  await pastikanAdmin();

  const hasilId = skemaUuid.safeParse(idProdukHukum);
  if (!hasilId.success) {
    return { errorUmum: PESAN_GALAT_HAPUS };
  }

  let tidakDitemukan = false;
  let gagalHapusBerkas = false;

  try {
    const supabase = await buatKlienSupabaseServer();

    const { data: dataLama, error: errorAmbil } = await supabase
      .from("produk_hukum")
      .select("id, file_url")
      .eq("id", hasilId.data)
      .maybeSingle();

    if (errorAmbil) {
      throw new Error(`Gagal memeriksa produk hukum: ${errorAmbil.message}`, {
        cause: errorAmbil,
      });
    }

    if (!dataLama) {
      tidakDitemukan = true;
    } else {
      // Minta baris terhapus dikembalikan karena RLS yang menolak delete hanya menghasilkan 0 baris tanpa error.
      const { data: terhapus, error: errorHapus } = await supabase
        .from("produk_hukum")
        .delete()
        .eq("id", hasilId.data)
        .select("id");

      if (errorHapus) {
        throw new Error(`Gagal menghapus produk hukum: ${errorHapus.message}`, {
          cause: errorHapus,
        });
      }

      if (!terhapus || terhapus.length === 0) {
        return { errorUmum: PESAN_GALAT_HAPUS };
      }

      const fileUrlLama =
        typeof dataLama.file_url === "string" ? dataLama.file_url : null;
      if (fileUrlLama) {
        const pathLama = ekstrakPathDokumenHukum(fileUrlLama);
        if (pathLama) {
          try {
            const pemakaiTersisa = await jumlahBarisPemakaiBerkas(
              fileUrlLama,
              undefined,
              supabase,
            );
            if (pemakaiTersisa === 0) {
              const terhapusBerkas = await hapusBerkasDokumenAman(
                supabase,
                pathLama,
              );
              if (!terhapusBerkas) {
                gagalHapusBerkas = true;
              }
            }
          } catch {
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
    redirect("/admin/produk-hukum?pesan=tidak-ditemukan");
  }

  updateTag(TAG_CACHE_PRODUK_HUKUM);
  redirect(
    gagalHapusBerkas
      ? "/admin/produk-hukum?pesan=dihapus&peringatan=berkas-hapus"
      : "/admin/produk-hukum?pesan=dihapus",
  );
}
