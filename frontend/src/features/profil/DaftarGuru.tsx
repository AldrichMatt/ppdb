"use client";

import { useRef, useState } from "react";
import Muat from "@/components/Muat";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { useKontenTerbit } from "@/services/konten";

const AWAL = 8;

export default function DaftarGuru() {
  const { data, ...keadaan } = useKontenTerbit("guru");
  const [semua, setSemua] = useState(false);
  const bagian = useRef<HTMLDivElement>(null);

  function ganti() {
    if (semua) bagian.current?.scrollIntoView({ block: "start" });
    setSemua(!semua);
  }

  return (
    <div ref={bagian} className="scroll-mt-24">
      <Muat
        {...keadaan}
        data={semua ? data : data.slice(0, AWAL)}
        kosong="Belum ada data pendidik."
        className="mt-7"
      >
        {(guru) => (
          <div
            id="daftar-guru"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {guru.map((g) => (
              <Card key={g.id} className="animate-muncul">
                <Placeholder
                  label={g.foto ? g.judul : "[Foto guru]"}
                  src={g.foto?.src}
                  className="aspect-[4/5] w-full"
                />
                <div className="px-4 py-3.5 wrap-anywhere">
                  <div className="leading-snug font-bold text-brand-dark">
                    {g.judul}
                  </div>
                  <div className="mt-0.5 text-sm text-muted">{g.tambahan}</div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Muat>
      {data.length > AWAL && !keadaan.memuat && (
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
              : `Lihat semua pendidik (${data.length})`}
          </button>
        </div>
      )}
    </div>
  );
}
