"use client";

import {
  akunAwal,
  kontenAwal,
  logAwal,
  pengaturanAwal,
  pesanAwal,
} from "@/data/awal";
import { jenisKonten } from "@/data/jenis-konten";
import { buatKoleksi, segarkanSemua, type Koleksi } from "./koleksi";
import { statusApi, sumberKontenApi } from "./peta-konten";
import { sumberPengaturanApi } from "./peta-spmb";
import { API_URL } from "./sumber-api";
import { kosongkanLokal, sumberLokal } from "./sumber-lokal";
import type {
  Akun,
  JenisId,
  Konten,
  Log,
  PengaturanSpmb,
  Pesan,
  PilihanSesi,
  StatusKonten,
  Sumber,
} from "./tipe";

// PUSAT PENGATURAN SUMBER DATA. Bawaannya semua data disimpan di browser. Fitur
// yang disebut di NEXT_PUBLIC_API_RESOURCES mengambil data dari API backend, jadi
// penyambungan bisa bertahap (lihat .env.example).
const fiturApi = (process.env.NEXT_PUBLIC_API_RESOURCES ?? "")
  .split(",")
  .map((f) => f.trim());

export const pakaiApi = (fitur: JenisId | "spmb") =>
  API_URL !== "" && (fiturApi.includes("semua") || fiturApi.includes(fitur));

/** true bila sudah ada fitur yang memakai API. */
export const adaApi = API_URL !== "" && fiturApi.some((f) => f !== "");

function koleksi<T extends { id: string }>(
  nama: string,
  awal: T[],
  api?: Sumber<T>,
): Koleksi<T> {
  return api
    ? buatKoleksi(nama, api, [])
    : buatKoleksi(nama, sumberLokal(nama, awal), awal);
}

export const koleksiKonten = Object.fromEntries(
  jenisKonten.map(({ kunci }) => [
    kunci,
    koleksi<Konten>(
      kunci,
      kontenAwal[kunci],
      pakaiApi(kunci) ? sumberKontenApi(kunci) : undefined,
    ),
  ]),
) as Record<JenisId, Koleksi<Konten>>;

export const koleksiPengaturan = koleksi<PengaturanSpmb>(
  "spmb",
  [pengaturanAwal],
  pakaiApi("spmb") ? sumberPengaturanApi() : undefined,
);

// Belum ada padanannya di backend, jadi selalu lokal. Untuk menyambungkan, beri
// Sumber API sebagai argumen ketiga seperti di atas.
export const koleksiPilihanSesi = koleksi<PilihanSesi>("pilihan-sesi", []);
export const koleksiPesan = koleksi<Pesan>("pesan", pesanAwal);
export const koleksiAkun = koleksi<Akun>("akun", akunAwal);
export const koleksiLog = koleksi<Log>("log", logAwal);

export const statusTersedia = (jenis: JenisId): StatusKonten[] =>
  pakaiApi(jenis) ? statusApi(jenis) : ["Draft", "Terbit", "Arsip"];

export const idBaru = () =>
  // randomUUID tidak tersedia bila dibuka lewat http://192.168.x.x dari HP.
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/** Mencatat aksi admin. Gagal mencatat tidak boleh menggagalkan aksinya. */
export async function catatLog(aksi: string, rincian: string) {
  const log: Log = {
    id: idBaru(),
    waktu: new Date().toISOString(),
    admin: "Admin Utama",
    aksi,
    rincian,
  };
  await koleksiLog.simpan(log, true).catch(() => {});
}

/** Menghapus semua perubahan di browser ini dan kembali ke data awal. */
export async function resetDataLokal() {
  await kosongkanLokal();
  segarkanSemua();
}
