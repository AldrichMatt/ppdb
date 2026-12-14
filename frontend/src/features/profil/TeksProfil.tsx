"use client";

import { cn } from "@/lib/cn";
import { useProfil } from "@/services/konten";

/** Teks dari Kelola konten › Profil. */
export default function TeksProfil({
  bagian,
  kutip = false,
  className,
}: {
  bagian: "sambutan" | "sejarah" | "visi";
  kutip?: boolean;
  className?: string;
}) {
  const { isi, memuat } = useProfil(bagian);
  return (
    <p
      className={cn(
        "wrap-anywhere whitespace-pre-line",
        memuat && "invisible",
        className,
      )}
    >
      {kutip && isi ? `“${isi}”` : isi}
    </p>
  );
}
