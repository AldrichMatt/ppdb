import type { Metadata } from "next";
import DataPendaftar from "@/features/admin/DataPendaftar";

export const metadata: Metadata = { title: "Data pendaftar" };

export default function PendaftarPage() {
  return <DataPendaftar />;
}
