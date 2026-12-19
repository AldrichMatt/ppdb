"use client";

import { Sinkron } from "@/components/Icons";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { usePengaturanSpmb } from "@/services/spmb";

/**
 * Membuka Spreadsheet SPMB di tab baru. Tautannya diambil dari Pengaturan SPMB
 * (bukan ditulis di kode) karena isinya data pribadi pendaftar.
 */
export function BukaSpreadsheet({
  variant,
  href,
  children = "Buka Spreadsheet SPMB ↗",
}: {
  variant?: "primary" | "outline";
  /** Tautan khusus, mis. ke baris pendaftar tertentu. */
  href?: string;
  children?: string;
}) {
  const toast = useToast();
  const { pengaturan } = usePengaturanSpmb();
  const tujuan = href || pengaturan.spreadsheet;
  return (
    <Button
      variant={variant}
      onClick={() => {
        if (tujuan) window.open(tujuan, "_blank", "noopener,noreferrer");
        else
          toast(
            "Tautan Spreadsheet belum diisi. Lengkapi di Pengaturan SPMB → Integrasi.",
            "galat",
          );
      }}
    >
      {children}
    </Button>
  );
}

export function TombolSinkron({
  memuat,
  onClick,
  size,
}: {
  memuat: boolean;
  onClick: () => void;
  size?: "sm" | "md";
}) {
  return (
    <Button variant="outline" size={size} disabled={memuat} onClick={onClick}>
      <Sinkron
        size={size === "sm" ? 16 : 18}
        className={cn(memuat && "animate-spin")}
      />
      {memuat ? "Memuat…" : "Sinkronkan"}
    </Button>
  );
}
