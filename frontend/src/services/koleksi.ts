"use client";

import { useSyncExternalStore } from "react";
import { GalatData, pesanGalat, type Sumber } from "./tipe";
import { bacaSesi, langgananSesi } from "./token";
import { perbaruiWaktu } from "./waktu";

export type Keadaan<T> = { data: T[]; memuat: boolean; galat: string | null };

export type Koleksi<T> = {
  langganan: (panggil: () => void) => () => void;
  baca: () => Keadaan<T>;
  bacaServer: () => Keadaan<T>;
  cobaLagi: () => void;
  simpan: (item: T, baru?: boolean) => Promise<T>;
  hapus: (id: string) => Promise<void>;
  /** Data terbaru langsung dari server, untuk pemeriksaan sebelum menyimpan. */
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

/** Memuat ulang semua data di tab ini dan tab lain. */
export function segarkanSemua() {
  bukaSaluran();
  saluran?.postMessage(SEMUA);
  penyegar.forEach((segarkan) => segarkan());
}

// Setelah masuk atau keluar, data dimuat ulang karena isinya bisa berbeda
// (mis. draft hanya terbaca oleh admin).
let sudahMasuk: boolean | null = null;
function pantauSesi() {
  if (sudahMasuk !== null) return;
  sudahMasuk = !!bacaSesi();
  langgananSesi(() => {
    const kini = !!bacaSesi();
    if (kini === sudahMasuk) return;
    sudahMasuk = kini;
    penyegar.forEach((segarkan) => segarkan());
  });
}

/* ---------- Koleksi ---------- */
/** Menyimpan hasil dari satu sumber data di memori dan membagikannya ke semua komponen. */
export function buatKoleksi<T extends { id: string }>(
  nama: string,
  sumber: Sumber<T>,
): Koleksi<T> {
  const keadaanAwal: Keadaan<T> = { data: [], memuat: true, galat: null };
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
      pantauSesi();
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

/** Isi koleksi yang ikut berubah saat data disimpan atau dihapus. */
export function useKoleksi<T>(k: Koleksi<T>): Keadaan<T> {
  return useSyncExternalStore(k.langganan, k.baca, k.bacaServer);
}

/* ---------- Muatan: satu hasil (bukan daftar) yang dibagikan ---------- */
export type Muatan<T> = {
  data: T | null;
  memuat: boolean;
  galat: string | null;
  /** true bila endpoint-nya belum ada di server. */
  belumAda: boolean;
  /** Waktu terakhir berhasil dimuat (ms). */
  waktu: number | null;
};

export type SumberMuatan<T> = {
  langganan: (panggil: () => void) => () => void;
  baca: () => Muatan<T>;
  bacaServer: () => Muatan<T>;
  /** segarkan = true meminta server mengambil data terbaru (mis. dari Spreadsheet). */
  muatUlang: (segarkan?: boolean) => void;
};

export function buatMuatan<T>(
  nama: string,
  ambil: (segarkan: boolean) => Promise<T>,
): SumberMuatan<T> {
  const awal: Muatan<T> = {
    data: null,
    memuat: true,
    galat: null,
    belumAda: false,
    waktu: null,
  };
  const pendengar = new Set<() => void>();
  let kini = awal;
  let mulai = false;
  let permintaan = 0;

  function ganti(bagian: Partial<Muatan<T>>) {
    kini = { ...kini, ...bagian };
    pendengar.forEach((panggil) => panggil());
  }

  async function muat(segarkan: boolean) {
    mulai = true;
    const ini = ++permintaan;
    ganti({ memuat: true });
    try {
      const data = await ambil(segarkan);
      if (ini !== permintaan) return;
      ganti({ data, memuat: false, galat: null, belumAda: false, waktu: Date.now() });
    } catch (e) {
      if (ini !== permintaan) return;
      ganti({
        memuat: false,
        galat: pesanGalat(e),
        belumAda: e instanceof GalatData && e.belumAda,
      });
    }
  }

  penyegar.set(nama, () => {
    if (mulai) void muat(false);
  });

  return {
    langganan(panggil) {
      pendengar.add(panggil);
      pantauSesi();
      if (!mulai) void muat(false);
      return () => {
        pendengar.delete(panggil);
      };
    },
    baca: () => kini,
    bacaServer: () => awal,
    muatUlang: (segarkan = true) => void muat(segarkan),
  };
}

export function useMuatan<T>(m: SumberMuatan<T>): Muatan<T> {
  return useSyncExternalStore(m.langganan, m.baca, m.bacaServer);
}
