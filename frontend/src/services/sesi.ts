"use client";

import { useSyncExternalStore } from "react";
import { panggilApi, type Isian } from "./sumber-api";
import { GalatData, type Pengguna } from "./tipe";
import { bacaSesi, langgananSesi, simpanSesi } from "./token";

/* ---------- Masuk dan keluar ---------- */
export const dariPengguna = (d: Isian): Pengguna => ({
  id: String(d.id),
  nama: String(d.full_name ?? d.username ?? ""),
  username: String(d.username ?? ""),
  email: String(d.email ?? ""),
  peran: d.role === "utama" ? "utama" : "admin",
});

export async function masuk(username: string, password: string) {
  const token = await panggilApi<{ access: string; refresh: string }>(
    "/auth/login/",
    "POST",
    { username, password },
    { tanpaToken: true },
  ).catch((e) => {
    if (e instanceof GalatData && e.kode === 401)
      throw new GalatData(
        "Username atau kata sandi salah, atau akun dinonaktifkan.",
        401,
      );
    throw e;
  });
  simpanSesi({
    akses: token.access,
    segar: token.refresh,
    aktif: Date.now(),
    pengguna: null,
  });

  try {
    const pengguna = dariPengguna(await panggilApi<Isian>("/auth/me/"));
    const s = bacaSesi();
    if (s) simpanSesi({ ...s, pengguna });
    return pengguna;
  } catch (e) {
    simpanSesi(null);
    if (e instanceof GalatData && e.kode === 403)
      throw new GalatData("Akun ini belum punya akses ke panel admin.", 403);
    throw e;
  }
}

export async function keluar() {
  const s = bacaSesi();
  simpanSesi(null);
  // Token refresh diblokir server supaya tidak bisa dipakai lagi.
  if (s)
    await panggilApi("/auth/logout/", "POST", { refresh: s.segar }, {
      tanpaToken: true,
    }).catch(() => {});
}

/** Memperbarui nama dan peran setelah akun sendiri diubah. */
export async function muatUlangPengguna() {
  const pengguna = dariPengguna(await panggilApi<Isian>("/auth/me/"));
  const s = bacaSesi();
  if (s) simpanSesi({ ...s, pengguna });
  return pengguna;
}

export async function ubahSandi(lama: string, baru: string, ulang: string) {
  await panggilApi("/auth/change-password/", "POST", {
    old_password: lama,
    new_password: baru,
    new_password_confirmation: ulang,
  });
}

/* ---------- Keadaan sesi untuk komponen ---------- */
export type KeadaanSesi =
  | { status: "memuat"; pengguna: null }
  | { status: "keluar"; pengguna: null }
  | { status: "masuk"; pengguna: Pengguna | null };

const MEMUAT: KeadaanSesi = { status: "memuat", pengguna: null };
const KELUAR: KeadaanSesi = { status: "keluar", pengguna: null };
let terakhir: { s: unknown; k: KeadaanSesi } = { s: undefined, k: MEMUAT };

function baca(): KeadaanSesi {
  const s = bacaSesi();
  if (s === terakhir.s) return terakhir.k;
  const k: KeadaanSesi = s
    ? { status: "masuk", pengguna: s.pengguna }
    : KELUAR;
  terakhir = { s, k };
  return k;
}

/** Saat render server dan sebelum hydrate selalu "memuat". */
export function useSesi(): KeadaanSesi {
  return useSyncExternalStore(langgananSesi, baca, () => MEMUAT);
}
