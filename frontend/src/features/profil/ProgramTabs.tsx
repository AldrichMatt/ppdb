"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { ekstrakurikuler, programSekolah } from "@/data/profil";
import { cn } from "@/lib/cn";

const kelompok = [
  { kunci: "program", nama: "Program sekolah", isi: programSekolah },
  { kunci: "ekskul", nama: "Ekstrakurikuler", isi: ekstrakurikuler },
];

export default function ProgramTabs() {
  const [aktif, setAktif] = useState("program");
  const dipilih = kelompok.find((k) => k.kunci === aktif) ?? kelompok[0];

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
                className={cn(k.kunci === aktif ? "text-sage" : "text-muted")}
              >
                ({k.isi.length})
              </span>
            </>
          ),
        }))}
      />
      <TabPanel
        id="program-tab"
        aktif={aktif}
        className="mt-5 grid gap-4.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {dipilih.isi.map((p) => (
          <Card key={p.nama} className="flex flex-col">
            <div
              aria-hidden="true"
              className="flex aspect-[4/3] w-full items-center justify-center bg-mint font-serif text-5xl font-bold text-brand/70"
            >
              {p.nama.replace(/\W/g, "").charAt(0)}
            </div>
            <div className="flex flex-col gap-2 px-5.5 py-5">
              <h3 className="text-lg leading-snug text-brand-dark">{p.nama}</h3>
              <p className="text-[15px] leading-relaxed text-muted">
                {p.deskripsi}
              </p>
            </div>
          </Card>
        ))}
      </TabPanel>
    </>
  );
}
