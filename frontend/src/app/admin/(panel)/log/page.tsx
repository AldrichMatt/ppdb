import type { Metadata } from "next";
import AkunLog from "@/features/admin/AkunLog";

export const metadata: Metadata = { title: "Log aktivitas" };

export default function LogPage() {
  return <AkunLog tabAwal="log" />;
}
