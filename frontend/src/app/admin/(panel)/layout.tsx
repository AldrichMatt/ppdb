import type { Metadata } from "next";
import AdminSidebar from "@/components/AdminSidebar";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: { default: "Panel Admin", template: "%s – Panel Admin" },
  robots: { index: false },
};

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-mist lg:flex">
        <AdminSidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-7 pb-12 md:px-9">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
