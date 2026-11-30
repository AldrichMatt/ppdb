import type { Metadata } from "next";
import PesanMasuk from "@/features/admin/PesanMasuk";

export const metadata: Metadata = { title: "Pesan masuk" };

// Halaman dari versi sebelumnya. Tidak ada di mockup Revisi 3 (kontak langsung
// lewat WhatsApp), jadi disimpan dengan gaya baru tanpa ditautkan dari menu.
export default function PesanPage() {
  return <PesanMasuk />;
}
