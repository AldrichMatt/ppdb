"use client";

import { jenisKonten } from "@/data/jenis-konten";
import { useKoleksi } from "./koleksi";
import { koleksiKonten, koleksiProfil } from "./data";
import type { JenisDaftar, Konten, ProfilSekolah } from "./tipe";
import { useSekarang } from "./waktu";

export const terjadwal = (k: Konten, sekarang: number | null) =>
  k.status === "Terbit" &&
  k.terbitPada !== null &&
  sekarang !== null &&
  Date.parse(k.terbitPada) > sekarang;

const pakaiUrutan = new Set(
  jenisKonten.filter((j) => j.urutan).map((j) => j.kunci),
);

/** Urutan tampil untuk jenis yang punya urutan, selain itu yang terbaru dulu. */
export function urutkan(jenis: JenisDaftar, daftar: Konten[]) {
  if (jenis === "agenda")
    // Agenda tanpa tanggal di akhir, sisanya dari tanggal terdekat.
    return daftar.toSorted((a, b) =>
      (a.tambahan || "9999").localeCompare(b.tambahan || "9999"),
    );
  if (jenis === "program")
    // Program sekolah dulu, lalu ekstrakurikuler.
    return daftar.toSorted(
      (a, b) => b.tambahan.localeCompare(a.tambahan) || a.urutan - b.urutan,
    );
  return daftar.toSorted((a, b) =>
    pakaiUrutan.has(jenis)
      ? a.urutan - b.urutan
      : (b.terbitPada ?? b.diubah).localeCompare(a.terbitPada ?? a.diubah),
  );
}

/** Konten yang boleh dilihat pengunjung: terbit dan jadwalnya sudah tiba. */
export function useKontenTerbit(jenis: JenisDaftar) {
  const { data, memuat, galat } = useKoleksi(koleksiKonten[jenis]);
  const sekarang = useSekarang();
  const terbit = data.filter(
    (k) => k.status === "Terbit" && !terjadwal(k, sekarang),
  );
  return {
    data: urutkan(jenis, terbit),
    memuat,
    galat,
    cobaLagi: koleksiKonten[jenis].cobaLagi,
  };
}

/** Profil sekolah (satu baris). profil null bila belum diisi di server. */
export function useProfil() {
  const { data, memuat, galat } = useKoleksi(koleksiProfil);
  return {
    profil: (data[0] ?? null) as ProfilSekolah | null,
    memuat,
    galat,
    cobaLagi: koleksiProfil.cobaLagi,
  };
}

export const simpanKonten = (
  jenis: JenisDaftar,
  konten: Konten,
  lama: Konten | null,
) => koleksiKonten[jenis].simpan(konten, !lama);

export const hapusKonten = (jenis: JenisDaftar, konten: Konten) =>
  koleksiKonten[jenis].hapus(konten.id);

export const simpanProfil = (profil: ProfilSekolah) =>
  koleksiProfil.simpan(profil, !profil.id);
