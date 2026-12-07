import type { MetadataRoute } from "next";
import { unstable_rethrow } from "next/navigation";
import {
  ambilEntriSitemapPengumuman,
  type EntriSitemapPengumuman,
} from "@/lib/data/pengumuman";
import { URL_SITUS } from "@/lib/situs";

const POLA_SLUG_VALID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const RUTE_STATIS: ReadonlyArray<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/tentang", changeFrequency: "monthly", priority: 0.7 },
  { path: "/anggota-parlemen", changeFrequency: "monthly", priority: 0.8 },
  { path: "/produk-hukum", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pengumuman", changeFrequency: "daily", priority: 0.9 },
  { path: "/mipa-mendengar", changeFrequency: "monthly", priority: 0.6 },
];

function pilihTanggalTerakhir(entri: EntriSitemapPengumuman): string | undefined {
  const kandidat = [entri.diperbarui_pada, entri.tanggal];
  for (const nilai of kandidat) {
    const bersih = nilai?.trim();
    if (bersih && !Number.isNaN(Date.parse(bersih))) {
      return bersih;
    }
  }
  return undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const daftarStatis: MetadataRoute.Sitemap = RUTE_STATIS.map((rute) => ({
    url: rute.path === "/" ? `${URL_SITUS}/` : `${URL_SITUS}${rute.path}`,
    changeFrequency: rute.changeFrequency,
    priority: rute.priority,
  }));

  let entriPengumuman: EntriSitemapPengumuman[] = [];
  try {
    entriPengumuman = await ambilEntriSitemapPengumuman();
  } catch (error) {
    unstable_rethrow(error);
    entriPengumuman = [];
  }

  const daftarPengumuman: MetadataRoute.Sitemap = [];
  for (const entri of entriPengumuman) {
    const slug = entri.slug?.trim();
    if (!slug || !POLA_SLUG_VALID.test(slug)) {
      continue;
    }

    const lastModified = pilihTanggalTerakhir(entri);
    daftarPengumuman.push({
      url: `${URL_SITUS}/pengumuman/${slug}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return [...daftarStatis, ...daftarPengumuman];
}
