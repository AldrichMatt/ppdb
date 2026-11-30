"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Konfirmasi } from "@/components/ui/Dialog";
import { useAksi } from "@/components/ui/useAksi";
import { modeScreenshot } from "@/lib/mode";
import { adaApi, resetDataLokal } from "@/services/data";

/** Pengingat bahwa data belum masuk ke server, beserta tombol reset. */
export default function BarModeLokal() {
  const [buka, setBuka] = useState(false);
  const { sibuk, jalankan } = useAksi();

  if (modeScreenshot) return null;

  async function reset() {
    // Halaman dimuat ulang supaya formulir yang terbuka ikut kembali ke awal.
    if (await jalankan(resetDataLokal)) window.location.reload();
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#EAC9A0] bg-warn-soft px-4 py-2 text-[13px] text-warn md:px-9">
      <span>
        <b>Mode demo.</b> {adaApi ? "Sebagian data masih" : "Data"} tersimpan di
        browser ini saja. Jangan memasukkan data pribadi asli.
      </span>
      <Button variant="outline" size="sm" onClick={() => setBuka(true)}>
        Reset ke data awal
      </Button>
      {buka && (
        <Konfirmasi
          judul="Reset ke data awal?"
          ya="Reset semua data"
          sibuk={sibuk}
          onYa={reset}
          onBatal={() => setBuka(false)}
        >
          Semua konten, foto, pengaturan SPMB, pilihan sesi, pesan, akun, dan
          log yang diubah di browser ini akan dihapus dan kembali ke data
          contoh.{adaApi && " Data di server tidak berubah."}
        </Konfirmasi>
      )}
    </div>
  );
}
