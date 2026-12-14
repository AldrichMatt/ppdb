"use client";

import { useSyncExternalStore } from "react";
import { pesanGalat, type Sumber } from "./tipe";
import { perbaruiWaktu } from "./waktu";

export type Keadaan<T> = { data: T[]; memuat: boolean; galat: string | null };

export type Koleksi<T> = {
  langganan: (panggil: () => void) => () => void;
  baca: () => Keadaan<T>;
  bacaServer: () => Keadaan<T>;
  cobaLagi: () => void;
  simpan: (item: T, baru?: boolean) => Promise<T>;
  hapus: (id: string) => Promise<void>;
  /** Data terbaru langsung dari sumber, untuk pemeriksaan sebelum menyimpan. */
  terbaru: () => Promise<T[]>;
};

/* ---------- Sinkron antartab ---------- */
// Admin biasanya membuka website publik di tab lain; perubahan langsung ikut tampil.
const SEMUA = "*";
const penyegar = new Map<string, () => void>();
let saluran: BroadcastChannel | null = null;

function bukaSaluran() {
  if (saluran || typeof BroadcastChannel === "undefined") return;
  saluran = new BroadcastChannel("sdit-al-hidayah");
  saluran.onmessage = (e) => {
    if (e.data === SEMUA) penyegar.forEach((segarkan) => segarkan());
    else penyegar.get(e.data)?.();
  };
}

/** Memuat ulang semua data di tab ini dan tab lain (setelah reset). */
export function segarkanSemua() {
  bukaSaluran();
  saluran?.postMessage(SEMUA);
  penyegar.forEach((segarkan) => segarkan());
}

/* ---------- Koleksi ---------- */
/**
 * Menyimpan hasil dari satu sumber data di memori dan membagikannya ke semua
 * komponen. `awal` dipakai di HTML dari server sebelum data selesai dimuat.
 */
export function buatKoleksi<T extends { id: string }>(
  nama: string,
  sumber: Sumber<T>,
  awal: T[],
): Koleksi<T> {
  const keadaanAwal: Keadaan<T> = { data: awal, memuat: true, galat: null };
  const pendengar = new Set<() => void>();
  let kini = keadaanAwal;
  let mulai = false;
  let pernahDimuat = false;
  let permintaan = 0;

  function ganti(bagian: Partial<Keadaan<T>>) {
    kini = { ...kini, ...bagian };
    perbaruiWaktu();
    pendengar.forEach((panggil) => panggil());
  }

  async function muat() {
    mulai = true;
    const ini = ++permintaan;
    try {
      const data = await sumber.daftar();
      if (ini !== permintaan) return; // ada permintaan yang lebih baru
      pernahDimuat = true;
      ganti({ data, memuat: false, galat: null });
    } catch (e) {
      if (ini !== permintaan) return;
      // Bila sebelumnya sudah berhasil, data lama tetap ditampilkan.
      ganti({ memuat: false, galat: pernahDimuat ? null : pesanGalat(e) });
    }
  }

  penyegar.set(nama, () => {
    if (mulai) void muat();
  });

  async function setelahTulis(data: T[]) {
    ganti({ data });
    bukaSaluran();
    saluran?.postMessage(nama);
    await muat();
  }

  return {
    langganan(panggil) {
      pendengar.add(panggil);
      bukaSaluran();
      if (!mulai) void muat();
      return () => {
        pendengar.delete(panggil);
      };
    },
    baca: () => kini,
    bacaServer: () => keadaanAwal,
    cobaLagi() {
      ganti({ memuat: true, galat: null });
      void muat();
    },
    async simpan(item, baru = false) {
      const hasil = await sumber.simpan(item, baru);
      const ada = kini.data.some((x) => x.id === hasil.id);
      await setelahTulis(
        ada
          ? kini.data.map((x) => (x.id === hasil.id ? hasil : x))
          : [...kini.data, hasil],
      );
      return hasil;
    },
    async hapus(id) {
      await sumber.hapus(id);
      await setelahTulis(kini.data.filter((x) => x.id !== id));
    },
    terbaru: () => sumber.daftar(),
  };
}

/** Isi koleksi yang ikut berubah saat data disimpan, dihapus, atau direset. */
export function useKoleksi<T>(k: Koleksi<T>): Keadaan<T> {
  return useSyncExternalStore(k.langganan, k.baca, k.bacaServer);
}
