import type { Metadata } from "next";
import KelolaKonten from "@/features/admin/KelolaKonten";

export const metadata: Metadata = { title: "Kelola konten" };

export default function KontenPage() {
  return <KelolaKonten />;
}
