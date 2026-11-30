"use client";

import { useState } from "react";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { agenda, berita, galeri, prestasi } from "@/data/konten";
import { cn } from "@/lib/cn";
import { LabelKategori } from "./LabelKategori";

const tabs = [
  { kunci: "berita", label: "Berita" },
  { kunci: "galeri", label: "Galeri" },
  { kunci: "agenda", label: "Agenda" },
  { kunci: "prestasi", label: "Prestasi" },
];

export default function BeritaTabs() {
  const [aktif, setAktif] = useState("berita");
  return (
    <>
      <Tabs
        id="berita-tab"
        label="Jenis konten"
        className="mt-4.5"
        tabs={tabs}
        aktif={aktif}
        onPilih={setAktif}
      />
      <TabPanel id="berita-tab" aktif={aktif} className="pt-6">
        {aktif === "berita" && <DaftarBerita />}
        {aktif === "galeri" && <DaftarGaleri />}
        {aktif === "agenda" && <DaftarAgenda />}
        {aktif === "prestasi" && <DaftarPrestasi />}
      </TabPanel>
    </>
  );
}

const PER_HALAMAN = 9;

function DaftarBerita() {
  const [halaman, setHalaman] = useState(1);
  const jumlah = Math.max(1, Math.ceil(berita.length / PER_HALAMAN));
  const tampil = berita.slice(
    (halaman - 1) * PER_HALAMAN,
    halaman * PER_HALAMAN,
  );

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tampil.map((b) => (
          <article
            key={b.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
          >
            <Placeholder label="[Foto sampul]" className="h-[180px] w-full" />
            <div className="flex flex-col gap-2 px-5 py-4.5">
              <LabelKategori>{b.kategori}</LabelKategori>
              <h2 className="text-lg leading-snug text-brand-dark">
                {b.judul}
              </h2>
              <span className="text-[13px] text-muted">
                {b.tanggal} · oleh {b.penulis}
              </span>
            </div>
          </article>
        ))}
      </div>
      <nav
        aria-label="Halaman berita"
        className="mt-8 flex justify-center gap-2"
      >
        {Array.from({ length: jumlah }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Halaman ${n}`}
            aria-current={n === halaman ? "page" : undefined}
            onClick={() => setHalaman(n)}
            className={cn(
              "min-h-11 min-w-11 rounded-lg border text-sm font-semibold",
              n === halaman
                ? "border-brand bg-brand text-white"
                : "border-line-strong bg-white text-ink hover:border-brand",
            )}
          >
            {n}
          </button>
        ))}
      </nav>
    </>
  );
}

function DaftarGaleri() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {galeri.map((g) => (
        <article
          key={g.id}
          className="overflow-hidden rounded-2xl border border-line bg-white"
        >
          <Placeholder label="[Foto galeri]" className="aspect-[4/3] w-full" />
          <div className="px-5 py-4">
            <h2 className="text-[17px] leading-snug text-brand-dark">
              {g.judul}
            </h2>
            <span className="text-[13px] text-muted">{g.keterangan}</span>
          </div>
        </article>
      ))}
    </div>
  );
}

function DaftarAgenda() {
  return (
    <ul className="flex flex-col gap-3">
      {agenda.map((a) => (
        <li key={a.id}>
          <Card className="flex items-center gap-4 p-4 md:gap-5 md:p-5">
            <span className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-mint text-brand-dark">
              <b className="text-lg leading-tight">[Tgl]</b>
              <span className="text-xs text-muted">[Bulan]</span>
            </span>
            <div className="min-w-0">
              <h2 className="text-[17px] leading-snug text-brand-dark">
                {a.judul}
              </h2>
              <span className="text-sm text-muted">{a.tempat}</span>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

function DaftarPrestasi() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {prestasi.map((p) => (
        <article
          key={p.id}
          className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
        >
          <Placeholder label="[Foto prestasi]" className="h-[180px] w-full" />
          <div className="flex flex-col gap-2 px-5 py-4.5">
            <span className="self-start rounded-full bg-warn-soft px-2.5 py-1 text-xs font-bold text-warn">
              {p.tingkat}
            </span>
            <h2 className="text-lg leading-snug text-brand-dark">{p.judul}</h2>
            <span className="text-[13px] text-muted">{p.siswa}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
