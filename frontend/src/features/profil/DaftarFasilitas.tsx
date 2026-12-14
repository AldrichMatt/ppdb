"use client";

import Muat from "@/components/Muat";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { useKontenTerbit } from "@/services/konten";

export default function DaftarFasilitas() {
  const keadaan = useKontenTerbit("fasilitas");
  return (
    <Muat {...keadaan} kosong="Belum ada data fasilitas." className="mt-7">
      {(fasilitas) => (
        <div className="grid gap-4.5 sm:grid-cols-2 lg:grid-cols-4">
          {fasilitas.map((f) => (
            <Card key={f.id}>
              <Placeholder
                label={
                  f.foto ? f.judul : `[Foto ${f.judul.replace(/[[\]]/g, "")}]`
                }
                src={f.foto?.src}
                className="h-[170px] w-full"
              />
              <div className="p-4 wrap-anywhere">
                <div className="font-bold text-brand-dark">{f.judul}</div>
                {f.isi && (
                  <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-muted">
                    {f.isi}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </Muat>
  );
}
