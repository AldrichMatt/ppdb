"use client";

import { jenisKonten } from "@/data/jenis-konten";
import { buatKoleksi, buatMuatan, type Koleksi } from "./koleksi";
import { ambilKunjungan, sumberAkun, sumberLog } from "./peta-akun";
import { statusApi, sumberKontenApi, sumberProfil } from "./peta-konten";
import { ambilPendaftar, ambilRingkasan } from "./peta-ppdb";
import { sumberPengaturanApi } from "./peta-spmb";
import type { JenisDaftar, Konten, StatusKonten } from "./tipe";

// PUSAT DATA. Semua data diambil dari API backend (NEXT_PUBLIC_API_URL).
// Alamat endpoint dan nama field ada di file peta-*.ts.

const jenisDaftar = jenisKonten
  .map((j) => j.kunci)
  .filter((k): k is JenisDaftar => k !== "profil");

export const koleksiKonten = Object.fromEntries(
  jenisDaftar.map((kunci) => [kunci, buatKoleksi(kunci, sumberKontenApi(kunci))]),
) as Record<JenisDaftar, Koleksi<Konten>>;

export const koleksiProfil = buatKoleksi("profil", sumberProfil());
export const koleksiPengaturan = buatKoleksi("spmb", sumberPengaturanApi());
export const koleksiAkun = buatKoleksi("akun", sumberAkun());
export const koleksiLog = buatKoleksi("log", sumberLog());

export const muatanRingkasan = buatMuatan("ringkasan", ambilRingkasan);
export const muatanPendaftar = buatMuatan("pendaftar", ambilPendaftar);
export const muatanKunjungan = buatMuatan("kunjungan", () => ambilKunjungan());

export const statusTersedia = (jenis: JenisDaftar): StatusKonten[] =>
  statusApi(jenis);

export { jenisDaftar };
