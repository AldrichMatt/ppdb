"use client";

import { useSyncExternalStore } from "react";

// Jam yang dipakai untuk konten terjadwal dan periode SPMB. Nilainya null saat
// render server supaya waktu build tidak ikut tersimpan di HTML statis.
const JEDA = 10_000;
const pendengar = new Set<() => void>();
let kini: number | null = null;
let detak: ReturnType<typeof setInterval> | undefined;

export function perbaruiWaktu() {
  kini = Date.now();
  pendengar.forEach((panggil) => panggil());
}

function langganan(panggil: () => void) {
  pendengar.add(panggil);
  detak ??= setInterval(perbaruiWaktu, JEDA);
  return () => {
    pendengar.delete(panggil);
    if (pendengar.size > 0) return;
    clearInterval(detak);
    detak = undefined;
    kini = null;
  };
}

const baca = () => (kini ??= Date.now());
const bacaServer = () => null;

export function useSekarang() {
  return useSyncExternalStore<number | null>(langganan, baca, bacaServer);
}
