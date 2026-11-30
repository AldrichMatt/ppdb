"use client";

import { useSyncExternalStore } from "react";
import { periodeAwal, type PeriodeSpmb } from "@/data/spmb";

// SEMENTARA: pengaturan periode disimpan di localStorage browser supaya tampilan
// "SPMB dibuka" dan "SPMB ditutup" bisa dicoba dari Admin > Pengaturan SPMB.
// Saat backend siap, cukup ganti isi file ini dengan pemanggilan API. Komponen
// lain tetap memakai usePeriodeSpmb(), useSpmbDibuka(), dan simpanPeriodeSpmb().
const KUNCI = "sdit-periode-spmb";
const pendengar = new Set<() => void>();

let mentahTerakhir: string | null = null;
let nilaiTerakhir: PeriodeSpmb = periodeAwal;

function baca(): PeriodeSpmb {
  let mentah: string | null = null;
  try {
    mentah = localStorage.getItem(KUNCI);
  } catch {
    return periodeAwal;
  }
  if (mentah !== mentahTerakhir) {
    mentahTerakhir = mentah;
    try {
      nilaiTerakhir = mentah
        ? { ...periodeAwal, ...JSON.parse(mentah) }
        : periodeAwal;
    } catch {
      nilaiTerakhir = periodeAwal;
    }
  }
  return nilaiTerakhir;
}

function langganan(panggil: () => void) {
  pendengar.add(panggil);
  window.addEventListener("storage", panggil);
  return () => {
    pendengar.delete(panggil);
    window.removeEventListener("storage", panggil);
  };
}

/** Tanggal hari ini di Bandung, format YYYY-MM-DD. */
function hariIniIso() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
}

/** SPMB dibuka bila sakelar aktif dan hari ini berada di dalam periode. */
function dibuka() {
  const p = baca();
  const hari = hariIniIso();
  return p.aktif && p.buka <= hari && hari <= p.tutup;
}

export function usePeriodeSpmb() {
  return useSyncExternalStore(langganan, baca, () => periodeAwal);
}

/** false saat render server dan hydration, lalu true di browser. */
export function useDiBrowser() {
  return useSyncExternalStore(
    langganan,
    () => true,
    () => false,
  );
}

export function useSpmbDibuka() {
  return useSyncExternalStore(langganan, dibuka, () => false);
}

export function simpanPeriodeSpmb(periode: PeriodeSpmb) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(periode));
  } catch {
    return false;
  }
  pendengar.forEach((panggil) => panggil());
  return true;
}
