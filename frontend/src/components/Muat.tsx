"use client";

import type { ReactNode } from "react";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { cn } from "@/lib/cn";

/**
 * Menampilkan daftar sesuai keadaannya: memuat, gagal, kosong, atau berisi.
 * Selama memuat, isi awal tetap memakan tempat tetapi tidak terlihat, supaya
 * halaman tidak melompat dan data lama tidak sempat muncul.
 */
export default function Muat<T>({
  data,
  memuat,
  galat,
  cobaLagi,
  kosong,
  className,
  children,
}: {
  data: T[];
  memuat: boolean;
  galat: string | null;
  cobaLagi: () => void;
  kosong: string;
  className?: string;
  children: (data: T[]) => ReactNode;
}) {
  if (galat)
    return (
      <Card
        className={cn(
          "flex flex-col items-center gap-3 p-8 text-center text-[15px] text-muted",
          className,
        )}
      >
        <p role="alert">{galat}</p>
        <Button variant="outline" size="sm" onClick={cobaLagi}>
          Coba lagi
        </Button>
      </Card>
    );
  if (data.length === 0)
    return (
      <Card
        className={cn("p-8 text-center text-[15px] text-muted", className)}
        aria-busy={memuat}
      >
        {memuat ? "Memuat…" : kosong}
      </Card>
    );
  return (
    <div className={cn(memuat && "invisible", className)} aria-busy={memuat}>
      {children(data)}
    </div>
  );
}
