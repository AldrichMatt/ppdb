"use client";

import { GalatData, type Pengguna } from "./tipe";

// Token JWT dari /api/auth/login/ disimpan di localStorage supaya panel admin
// tetap masuk saat dibuka di tab lain. Akses berlaku 15 menit dan diperbarui
// otomatis dengan token refresh (1 hari). Sesi juga berakhir setelah 60 menit
// tanpa aktivitas, sesuai keterangan di halaman login.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(
  /\/+$/,
  "",
);

const KUNCI = "sdit-al-hidayah:sesi";
export const BATAS_DIAM = 60 * 60 * 1000;

export type Simpanan = {
  akses: string;
  segar: string;
  aktif: number; // waktu aktivitas terakhir (ms)
  pengguna: Pengguna | null;
};

/* ---------- Penyimpanan ---------- */
const pendengar = new Set<() => void>();
let mentah: string | null = null;
let terbaca: Simpanan | null = null;

function bacaMentah(): Simpanan | null {
  if (typeof window === "undefined") return null;
  const teks = window.localStorage.getItem(KUNCI);
  if (teks !== mentah) {
    mentah = teks;
    try {
      terbaca = teks ? (JSON.parse(teks) as Simpanan) : null;
    } catch {
      terbaca = null;
    }
  }
  return terbaca;
}

/** Sesi yang tersimpan, atau null bila belum masuk atau sudah terlalu lama diam. */
export function bacaSesi(): Simpanan | null {
  const s = bacaMentah();
  if (s && Date.now() - s.aktif > BATAS_DIAM) {
    simpanSesi(null);
    return null;
  }
  return s;
}

export function simpanSesi(s: Simpanan | null) {
  try {
    if (s) window.localStorage.setItem(KUNCI, JSON.stringify(s));
    else window.localStorage.removeItem(KUNCI);
  } catch {
    // Penyimpanan diblokir (mis. mode privat ketat): sesi hanya bertahan di tab ini.
  }
  mentah = s ? JSON.stringify(s) : null;
  terbaca = s;
  pendengar.forEach((panggil) => panggil());
}

export function langgananSesi(panggil: () => void) {
  pendengar.add(panggil);
  // Masuk atau keluar di tab lain ikut terbaca di tab ini.
  const dariTabLain = (e: StorageEvent) => {
    if (e.key === KUNCI || e.key === null) panggil();
  };
  window.addEventListener("storage", dariTabLain);
  return () => {
    pendengar.delete(panggil);
    window.removeEventListener("storage", dariTabLain);
  };
}

/** Menandai admin masih aktif. Dipanggil paling sering sekali per menit. */
export function sentuhSesi() {
  const s = bacaSesi();
  if (s && Date.now() - s.aktif > 60_000)
    simpanSesi({ ...s, aktif: Date.now() });
}

/** Token akses untuk header Authorization, atau null bila belum masuk. */
export function tokenAkses() {
  const s = bacaSesi();
  if (!s) return null;
  sentuhSesi();
  return s.akses;
}

/* ---------- Memperbarui token ---------- */
// Backend memutar token refresh dan memblokir yang lama, jadi dua tab tidak
// boleh memperbarui bersamaan. Web Locks menjaga antartab, janji ini di dalam tab.
let sedang: Promise<string | null> | null = null;

async function perbarui(lama: string): Promise<string | null> {
  const s = bacaSesi();
  if (!s) return null;
  if (s.akses !== lama) return s.akses; // sudah diperbarui tab lain

  let jawab: Response;
  try {
    jawab = await fetch(`${API_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refresh: s.segar }),
      cache: "no-store",
    });
  } catch {
    throw new GalatData("Server tidak dapat dihubungi. Periksa koneksi Anda.");
  }
  if (!jawab.ok) {
    if (jawab.status === 400 || jawab.status === 401) simpanSesi(null);
    return null;
  }
  const isi = (await jawab.json()) as { access: string; refresh?: string };
  simpanSesi({
    ...s,
    akses: isi.access,
    segar: isi.refresh ?? s.segar,
    aktif: Date.now(),
  });
  return isi.access;
}

/** Token akses baru setelah yang lama ditolak, atau null bila harus masuk lagi. */
export function perbaruiToken(lama: string): Promise<string | null> {
  if (sedang) return sedang;
  const janji: Promise<string | null> =
    typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks
          .request("sdit-al-hidayah:token", () => perbarui(lama))
          // Tipe bawaan Web Locks belum meratakan janji di dalam janji.
          .then((hasil) => hasil)
      : perbarui(lama);
  const ini = janji.finally(() => {
    sedang = null;
  });
  sedang = ini;
  return ini;
}
