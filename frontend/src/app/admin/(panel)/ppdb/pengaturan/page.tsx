import type { Metadata } from "next";
import PengaturanSpmb from "@/features/admin/PengaturanSpmb";

export const metadata: Metadata = { title: "Pengaturan SPMB" };

export default function PengaturanPage() {
  return <PengaturanSpmb />;
}
