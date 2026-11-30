"use client";

import { Sinkron } from "@/components/Icons";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

// Tautan Spreadsheet berisi data pribadi pendaftar, jadi tidak ditulis di kode.
// Nanti diambil dari Pengaturan SPMB lewat API.
export function BukaSpreadsheet({
  variant,
  children = "Buka Spreadsheet SPMB ↗",
}: {
  variant?: "primary" | "outline";
  children?: string;
}) {
  const toast = useToast();
  return (
    <Button
      variant={variant}
      onClick={() =>
        toast(
          "Tautan Spreadsheet akan aktif setelah Pengaturan SPMB tersambung ke backend.",
        )
      }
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
