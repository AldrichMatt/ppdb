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
  const { profil, memuat, galat } = useProfil();
  const isi = profil?.[bagian] ?? "";
  return (
    <p
      className={cn(
        "wrap-anywhere whitespace-pre-line",
        memuat && "invisible",
        className,
      )}
    >
      {memuat
        ? "\u00a0"
        : isi
          ? kutip
            ? `“${isi}”`
            : isi
          : galat
            ? "Informasi ini belum dapat dimuat dari server."
            : "Informasi ini belum diisi sekolah."}
    </p>
  );
}
