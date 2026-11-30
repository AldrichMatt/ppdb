"use client";

import { useRef, useState } from "react";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { guru } from "@/data/profil";

const AWAL = 8;

export default function DaftarGuru() {
  const [semua, setSemua] = useState(false);
  const bagian = useRef<HTMLDivElement>(null);

  function ganti() {
    if (semua) bagian.current?.scrollIntoView({ block: "start" });
    setSemua(!semua);
  }

  return (
    <div ref={bagian} className="scroll-mt-24">
      <div
        id="daftar-guru"
        className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {(semua ? guru : guru.slice(0, AWAL)).map((g) => (
          <Card key={g.nama} className="animate-muncul">
            <Placeholder label="[Foto guru]" className="aspect-[4/5] w-full" />
            <div className="px-4 py-3.5">
              <div className="leading-snug font-bold text-brand-dark">
                {g.nama}
              </div>
              <div className="mt-0.5 text-sm text-muted">{g.jabatan}</div>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          aria-expanded={semua}
          aria-controls="daftar-guru"
          onClick={ganti}
          className="min-h-11 rounded-xl border border-line-strong bg-white px-5 font-semibold text-brand-dark transition-colors hover:border-brand"
        >
          {semua
            ? "Tampilkan lebih sedikit"
            : `Lihat semua pendidik (${guru.length})`}
        </button>
      </div>
    </div>
  );
}
