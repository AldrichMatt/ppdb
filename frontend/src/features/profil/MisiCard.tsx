"use client";

import { useState } from "react";
import { Eyebrow } from "@/components/SectionTitle";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { useProfil } from "@/services/konten";

const AWAL = 3;

export default function MisiCard() {
  const { isi, memuat } = useProfil("misi");
  const [semua, setSemua] = useState(false);
  // Di Kelola konten, satu baris = satu misi.
  const misi = isi.split("\n").filter((m) => m.trim());

  return (
    <Card
      className={cn("flex flex-col gap-4 p-8 md:p-10", memuat && "*:invisible")}
    >
      <Eyebrow>Misi</Eyebrow>
      <ol id="daftar-misi" className="flex flex-col gap-3.5">
        {(semua ? misi : misi.slice(0, AWAL)).map((m, i) => (
          <li
            key={i}
            className="flex animate-muncul gap-3.5 text-[15px] leading-relaxed"
          >
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint text-sm font-bold text-brand"
            >
              {i + 1}
            </span>
            <span className="min-w-0 wrap-anywhere">{m}</span>
          </li>
        ))}
      </ol>
      {misi.length > AWAL && (
        <button
          type="button"
          aria-expanded={semua}
          aria-controls="daftar-misi"
          onClick={() => setSemua(!semua)}
          className="mt-auto min-h-11 self-start text-[15px] font-semibold text-brand hover:text-brand-dark"
        >
          {semua
            ? "Tampilkan lebih sedikit"
            : `Lihat semua misi (${misi.length})`}
        </button>
      )}
    </Card>
  );
}
