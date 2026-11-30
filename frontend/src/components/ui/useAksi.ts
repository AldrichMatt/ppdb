"use client";

import { useRef, useState } from "react";
import { pesanGalat } from "@/services/tipe";
import { useToast } from "./Toast";

/**
 * Menjalankan aksi simpan/hapus: mencegah klik ganda dan menampilkan toast bila
 * gagal. Hasilnya true bila aksi berhasil.
 */
export function useAksi() {
  const toast = useToast();
  const [sibuk, setSibuk] = useState(false);
  const jalan = useRef(false);

  async function jalankan(aksi: () => Promise<unknown>) {
    if (jalan.current) return false;
    jalan.current = true;
    setSibuk(true);
    try {
      await aksi();
      return true;
    } catch (e) {
      toast(pesanGalat(e), "galat");
      return false;
    } finally {
      jalan.current = false;
      setSibuk(false);
    }
  }

  return { sibuk, jalankan };
}
