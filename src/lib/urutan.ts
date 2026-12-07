export type ArahGeser = "naik" | "turun";

export interface ItemUrutan {
  id: string;
  urutan: number;
  dibuat_pada: string;
}

export interface HasilGeserKelompok<T extends ItemUrutan> {
  daftar: T[];
  tidakBerubah: boolean;
}

export interface PerubahanUrutanItem {
  id: string;
  urutan: number;
}

function bandingkanString(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

function bandingkanWaktuIso(a: string, b: string): number {
  const waktuA = Date.parse(a);
  const waktuB = Date.parse(b);

  if (Number.isFinite(waktuA) && Number.isFinite(waktuB) && waktuA !== waktuB) {
    return waktuA - waktuB;
  }

  return bandingkanString(a, b);
}

export function urutkanKelompok<T extends ItemUrutan>(
  daftar: readonly T[],
): T[] {
  return [...daftar].sort((a, b) => {
    if (a.urutan !== b.urutan) {
      return a.urutan - b.urutan;
    }

    const bedaWaktu = bandingkanWaktuIso(a.dibuat_pada, b.dibuat_pada);
    if (bedaWaktu !== 0) {
      return bedaWaktu;
    }

    return bandingkanString(a.id, b.id);
  });
}

export function normalisasiKelompok<T extends ItemUrutan>(
  daftar: readonly T[],
): T[] {
  return urutkanKelompok(daftar).map((item, indeks) => ({
    ...item,
    urutan: indeks + 1,
  }));
}

export function geserDalamKelompok<T extends ItemUrutan>(
  daftar: readonly T[],
  id: string,
  arah: ArahGeser,
): HasilGeserKelompok<T> {
  const terurut = urutkanKelompok(daftar);
  const indeks = terurut.findIndex((item) => item.id === id);

  if (indeks === -1) {
    return {
      daftar: daftar.map((item) => ({ ...item })),
      tidakBerubah: true,
    };
  }

  const targetIndeks = arah === "naik" ? indeks - 1 : indeks + 1;
  if (targetIndeks < 0 || targetIndeks >= terurut.length) {
    return {
      daftar: daftar.map((item) => ({ ...item })),
      tidakBerubah: true,
    };
  }

  const tertukar = [...terurut];
  const sementara = tertukar[indeks];
  tertukar[indeks] = tertukar[targetIndeks];
  tertukar[targetIndeks] = sementara;

  const hasilNormal = tertukar.map((item, posisi) => ({
    ...item,
    urutan: posisi + 1,
  }));

  return {
    daftar: hasilNormal,
    tidakBerubah: false,
  };
}

export function perubahanUrutan(
  lama: readonly ItemUrutan[],
  baru: readonly ItemUrutan[],
): PerubahanUrutanItem[] {
  const urutanLama = new Map<string, number>();
  for (const item of lama) {
    urutanLama.set(item.id, item.urutan);
  }

  const hasil: PerubahanUrutanItem[] = [];
  for (const item of baru) {
    if (urutanLama.get(item.id) !== item.urutan) {
      hasil.push({ id: item.id, urutan: item.urutan });
    }
  }

  return hasil;
}

export function urutanBerikutnya(
  daftar: readonly Pick<ItemUrutan, "urutan">[],
): number {
  if (daftar.length === 0) {
    return 1;
  }

  let maksimum = 0;
  for (const item of daftar) {
    if (Number.isFinite(item.urutan) && item.urutan > maksimum) {
      maksimum = item.urutan;
    }
  }

  return maksimum + 1;
}
