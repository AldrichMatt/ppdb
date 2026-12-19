"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useSesi } from "@/services/sesi";
import { sentuhSesi } from "@/services/token";

/**
 * Panel admin hanya tampil untuk akun yang sudah masuk. Halaman dibuat statis,
 * jadi pemeriksaan dilakukan di browser; server tetap menolak tanpa token.
 */
export default function PenjagaPanel({ children }: { children: ReactNode }) {
  const { status } = useSesi();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (status === "keluar")
      router.replace(`/admin/login?lanjut=${encodeURIComponent(path)}`);
  }, [status, path, router]);

  // Mengetik dan mengklik dihitung sebagai aktivitas (batas diam 60 menit).
  useEffect(() => {
    if (status !== "masuk") return;
    const sentuh = () => sentuhSesi();
    window.addEventListener("pointerdown", sentuh);
    window.addEventListener("keydown", sentuh);
    return () => {
      window.removeEventListener("pointerdown", sentuh);
      window.removeEventListener("keydown", sentuh);
    };
  }, [status]);

  if (status !== "masuk")
    return (
      <div
        role="status"
        className="flex min-h-[60vh] items-center justify-center text-sm text-muted"
      >
        {status === "memuat" ? "Memeriksa sesi…" : "Mengalihkan ke halaman masuk…"}
      </div>
    );
  return children;
}
