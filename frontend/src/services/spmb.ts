"use client";

import { pengaturanAwal } from "@/data/awal";
import { pendaftar as dataPendaftar, type Pendaftar } from "@/data/pendaftar";
import { tanggalWib } from "@/lib/format";
import { useKoleksi } from "./koleksi";
import { catatLog, koleksiPengaturan, koleksiPilihanSesi } from "./data";
import {
  GalatData,
  type PengaturanSpmb,
  type PilihanSesi,
  type Sesi,
} from "./tipe";
import { useSekarang } from "./waktu";

/* ---------- Pengaturan ---------- */
export function usePengaturanSpmb() {
  const { data, memuat, galat } = useKoleksi(koleksiPengaturan);
  return {
    pengaturan: data[0] ?? pengaturanAwal,
    // Bila server gagal, nilai awal tidak boleh tampil seolah-olah data asli.
    memuat: memuat || data.length === 0,
    galat,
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

/** Daftar hal yang berubah, untuk log aktivitas. */
function perubahan(lama: PengaturanSpmb, baru: PengaturanSpmb) {
  const nama: Partial<Record<keyof PengaturanSpmb, string>> = {
    aktif: baru.aktif ? "pendaftaran dibuka" : "pendaftaran ditutup",
    tahunAjaran: "tahun ajaran",
    buka: "tanggal buka",
    tutup: "tanggal tutup",
    kuota: "kuota",
    acuanUsia: "tanggal acuan usia",
    usiaTahun: "usia minimal",
    usiaBulan: "usia minimal",
    sesi: "sesi tes",
    biaya: "rincian biaya",
    googleForm: "Google Form",
    grupWa: "grup WhatsApp",
    sosialisasi: "jadwal sosialisasi",
  };
  const beda = (Object.keys(nama) as (keyof PengaturanSpmb)[])
    .filter((k) => JSON.stringify(lama[k]) !== JSON.stringify(baru[k]))
    .map((k) => nama[k]);
  return [...new Set(beda)].join(", ");
}

export async function simpanPengaturan(
  lama: PengaturanSpmb,
  baru: PengaturanSpmb,
) {
  const hasil = await koleksiPengaturan.simpan(baru);
  const isi = perubahan(lama, hasil);
  if (isi) await catatLog("Ubah pengaturan", `SPMB: ${isi}`);
  return hasil;
}

/* ---------- Pendaftar ---------- */
// Data pendaftar masih contoh (aslinya dari Spreadsheet). Yang tersimpan di
// browser hanya sesi yang dipilih lewat halaman Cek status.

/** Usia pada tanggal acuan, dalam bulan penuh. */
function usiaBulan(lahir: string, acuan: string) {
  const [th1, bl1, tg1] = lahir.split("-").map(Number);
  const [th2, bl2, tg2] = acuan.split("-").map(Number);
  return (th2 - th1) * 12 + (bl2 - bl1) - (tg2 < tg1 ? 1 : 0);
}

export type PendaftarLengkap = Pendaftar & {
  usia: string;
  usiaKurang: boolean;
  sesi: Sesi | null;
};

function lengkapi(
  p: Pendaftar,
  atur: PengaturanSpmb,
  pilihan: PilihanSesi[],
): PendaftarLengkap {
  const pilih = pilihan.find((x) => x.id === p.no);
  const sesiId = pilih?.sesiId ?? p.sesiId;
  const bulan = usiaBulan(p.tanggalLahir, atur.acuanUsia);
  return {
    ...p,
    sesiId,
    sesi: atur.sesi.find((s) => s.id === sesiId) ?? null,
    status: pilih && p.status === "Formulir Lunas" ? "Terjadwal Tes" : p.status,
    usia: `${Math.floor(bulan / 12)} th ${bulan % 12} bln`,
    usiaKurang: bulan < atur.usiaTahun * 12 + atur.usiaBulan,
  };
}

export function usePendaftar() {
  const { pengaturan } = usePengaturanSpmb();
  const { data: pilihan } = useKoleksi(koleksiPilihanSesi);
  return dataPendaftar.map((p) => lengkapi(p, pengaturan, pilihan));
}

export const jumlahTerisi = (daftar: Pendaftar[], sesiId: string) =>
  daftar.filter((p) => p.sesiId === sesiId).length;

export async function pilihSesi(no: string, sesi: Sesi) {
  // Dihitung dari data terbaru, karena kursi bisa habis diambil dari tab lain.
  const [pilihan, [atur]] = await Promise.all([
    koleksiPilihanSesi.terbaru(),
    koleksiPengaturan.terbaru(),
  ]);
  const kini = atur?.sesi.find((s) => s.id === sesi.id);
  if (!kini) throw new GalatData("Sesi ini sudah tidak tersedia.");
  const daftar = dataPendaftar.map((p) => lengkapi(p, atur, pilihan));
  if (jumlahTerisi(daftar, kini.id) >= kini.kapasitas)
    throw new GalatData("Sesi ini baru saja penuh. Silakan pilih sesi lain.");
  if (pilihan.some((x) => x.id === no))
    throw new GalatData("Sesi tes sudah pernah dipilih.");
  await koleksiPilihanSesi.simpan({ id: no, sesiId: kini.id }, true);
}
