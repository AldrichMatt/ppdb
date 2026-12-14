"use client";

import { useState } from "react";
import Muat from "@/components/Muat";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { KELOMPOK_EKSKUL, KELOMPOK_PROGRAM } from "@/data/jenis-konten";
import { cn } from "@/lib/cn";
import { useKontenTerbit } from "@/services/konten";

const kelompok = [
  { kunci: "program", nama: KELOMPOK_PROGRAM },
  { kunci: "ekskul", nama: KELOMPOK_EKSKUL },
];

export default function ProgramTabs() {
  const { data, ...keadaan } = useKontenTerbit("program");
  const [aktif, setAktif] = useState("program");
  const dipilih = kelompok.find((k) => k.kunci === aktif) ?? kelompok[0];
  const isi = (nama: string) => data.filter((p) => p.tambahan === nama);

  return (
    <>
      <Tabs
        id="program-tab"
        label="Kelompok program"
        className="mt-5"
        aktif={aktif}
        onPilih={setAktif}
        tabs={kelompok.map((k) => ({
          kunci: k.kunci,
          label: (
            <>
              {k.nama}{" "}
              <span
                className={cn(
                  k.kunci === aktif ? "text-sage" : "text-muted",
                  keadaan.memuat && "invisible",
                )}
              >
                ({isi(k.nama).length})
              </span>
            </>
          ),
        }))}
      />
      <TabPanel id="program-tab" aktif={aktif} className="mt-5">
        <Muat
          {...keadaan}
          data={isi(dipilih.nama)}
          kosong={`Belum ada data ${dipilih.nama.toLowerCase()}.`}
        >
          {(program) => (
            <div className="grid gap-4.5 sm:grid-cols-2 lg:grid-cols-4">
              {program.map((p) => (
                <Card key={p.id} className="flex flex-col">
                  {p.foto ? (
                    <Placeholder
                      label={p.judul}
                      src={p.foto.src}
                      className="aspect-[4/3] w-full"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex aspect-[4/3] w-full items-center justify-center bg-mint font-serif text-5xl font-bold text-brand/70"
                    >
                      {p.judul.replace(/\W/g, "").charAt(0)}
                    </div>
                  )}
                  <div className="flex flex-col gap-2 px-5.5 py-5 wrap-anywhere">
                    <h3 className="text-lg leading-snug text-brand-dark">
                      {p.judul}
                    </h3>
                    <p className="text-[15px] leading-relaxed whitespace-pre-line text-muted">
                      {p.isi}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Muat>
      </TabPanel>
    </>
  );
}
