"use client";

import { tanggalWib } from "@/lib/format";
import { useKoleksi, useMuatan } from "./koleksi";
import { koleksiPengaturan, muatanPendaftar, muatanRingkasan } from "./data";
import { KODE_BIAYA } from "./peta-spmb";
import type { Ringkasan } from "./peta-ppdb";
import type { KodeBiaya, PengaturanSpmb } from "./tipe";
import { useSekarang } from "./waktu";

/** Isi formulir saat periode SPMB belum pernah dibuat di server. */
export const PENGATURAN_BARU: PengaturanSpmb = {
  id: "",
  aktif: false,
  tahunAjaran: "",
  buka: "",
  tutup: "",
  kuota: 40,
  acuanUsia: "",
  usiaTahun: 6,
  usiaBulan: 6,
  sesi: [],
  biaya: Object.fromEntries(KODE_BIAYA.map((k) => [k, 0])) as Record<
    KodeBiaya,
    number
  >,
  googleForm: "",
  spreadsheet: "",
  appsScript: "",
  grupWa: "",
  sosialisasi: "",
};

/* ---------- Pengaturan ---------- */
export function usePengaturanSpmb() {
  const { data, memuat, galat } = useKoleksi(koleksiPengaturan);
  const ada = data.length > 0;
  return {
    pengaturan: data[0] ?? PENGATURAN_BARU,
    ada,
    // Selama belum ada data asli, isinya tidak boleh tampil seolah-olah benar.
    memuat: memuat || !ada,
    /** Sudah selesai dimuat tanpa galat (boleh jadi belum diatur). */
    siap: !memuat && !galat,
    /** Galat dari server, mis. tidak tersambung. */
    galat,
    /** Server bisa dibuka, tetapi periode SPMB belum pernah dibuat. */
    belumDiatur: !memuat && !galat && !ada,
    cobaLagi: koleksiPengaturan.cobaLagi,
  };
}

/** SPMB dibuka bila sakelar aktif dan hari ini (WIB) berada di dalam periode. */
export function useSpmbDibuka() {
  const { pengaturan: p, memuat } = usePengaturanSpmb();
  const sekarang = useSekarang();
  if (memuat || sekarang === null) return false;
  const hari = tanggalWib(sekarang);
  return p.aktif && p.buka <= hari && hari <= p.tutup;
}

export const simpanPengaturan = (p: PengaturanSpmb) =>
  koleksiPengaturan.simpan(p, !p.id);

/* ---------- Data pendaftar (dari Spreadsheet lewat backend) ---------- */
export const useRingkasan = () => useMuatan(muatanRingkasan);
export const usePendaftar = () => useMuatan(muatanPendaftar);

/** Jumlah peserta di sesi ini menurut ringkasan, atau null bila belum diketahui. */
export const terisiSesi = (r: Ringkasan | null, kode: string) =>
  r?.sesi.find((s) => s.kode === kode)?.terisi ?? null;
