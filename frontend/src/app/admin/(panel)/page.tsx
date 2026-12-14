import type { Metadata } from "next";
import Dashboard from "@/features/admin/Dashboard";

// title.template dari layout tidak berlaku untuk halaman di segmen yang sama.
export const metadata: Metadata = {
  title: { absolute: "Dashboard – Panel Admin" },
};

export default function DashboardPage() {
  return <Dashboard />;
}
