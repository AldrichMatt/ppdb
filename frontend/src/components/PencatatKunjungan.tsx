"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { catatKunjungan } from "@/services/peta-akun";

/** Mencatat kunjungan halaman publik untuk statistik di dashboard admin. */
export default function PencatatKunjungan() {
  const halaman = usePathname();
  useEffect(() => {
    void catatKunjungan(halaman);
  }, [halaman]);
  return null;
}
