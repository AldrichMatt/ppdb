"use client";

import { jenisKonten, PROFIL } from "@/data/jenis-konten";
import { useKoleksi } from "./koleksi";
import { catatLog, koleksiKonten } from "./data";
import type { JenisId, Konten } from "./tipe";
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
export function urutkan(jenis: JenisId, daftar: Konten[]) {
  if (jenis === "profil") return daftar;
  if (jenis === "agenda")
    // Agenda tanpa tanggal (contoh) di akhir, sisanya dari tanggal terdekat.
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
export function useKontenTerbit(jenis: JenisId) {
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

/** Satu bagian halaman Profil, mis. useProfil("visi"). */
export function useProfil(bagian: keyof typeof PROFIL) {
  const { data, memuat } = useKoleksi(koleksiKonten.profil);
  const isi = data.find((k) => k.id === PROFIL[bagian]);
  return { isi: isi?.isi ?? "", foto: isi?.foto ?? null, memuat };
}

function aksiSimpan(lama: Konten | null, baru: Konten) {
  if (baru.status !== lama?.status) {
    if (baru.status === "Terbit") return "Terbitkan konten";
    if (baru.status === "Arsip") return "Arsipkan konten";
  }
  return lama ? "Ubah konten" : "Tambah konten";
}

const label = (jenis: JenisId, k: Konten) =>
  `${jenisKonten.find((j) => j.kunci === jenis)?.label} “${k.judul}”`;

export async function simpanKonten(
  jenis: JenisId,
  konten: Konten,
  lama: Konten | null,
) {
  const hasil = await koleksiKonten[jenis].simpan(konten, !lama);
  await catatLog(aksiSimpan(lama, hasil), label(jenis, hasil));
  return hasil;
}

export async function hapusKonten(jenis: JenisId, konten: Konten) {
  await koleksiKonten[jenis].hapus(konten.id);
  await catatLog("Hapus konten", label(jenis, konten));
}
