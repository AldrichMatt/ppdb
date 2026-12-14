import type { Metadata } from "next";
import AkunLog from "@/features/admin/AkunLog";

export const metadata: Metadata = { title: "Akun & log" };

export default function AkunPage() {
  return <AkunLog tabAwal="akun" />;
}
