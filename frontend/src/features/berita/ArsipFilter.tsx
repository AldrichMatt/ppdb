"use client";

import { useState } from "react";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { arsip, kategoriArsip, type KategoriArsip } from "@/data/konten";
import { cn } from "@/lib/cn";

const daftarTahun = [...new Set(arsip.map((a) => a.tahun))].sort(
  (a, b) => b - a,
);
const daftarKategori = ["Semua", ...kategoriArsip] as const;

export default function ArsipFilter() {
  const [tahun, setTahun] = useState(daftarTahun[0]);
  const [kategori, setKategori] = useState<"Semua" | KategoriArsip>("Semua");
  const tampil = arsip.filter(
    (a) =>
      a.tahun === tahun && (kategori === "Semua" || a.kategori === kategori),
  );

  return (
    <section className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-7 px-4 pt-8 md:px-8">
      <nav
        aria-label="Pilih tahun"
        className="flex w-full flex-row gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-2 md:w-52 md:flex-col"
      >
        {daftarTahun.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={t === tahun}
            onClick={() => setTahun(t)}
            className={cn(
              "flex min-h-12 shrink-0 items-center justify-between gap-4 rounded-xl px-4 text-left text-[15px] font-semibold",
              t === tahun
                ? "bg-brand-dark text-white"
                : "text-ink hover:bg-mist",
            )}
          >
            <span>{t}</span>
            <span className="text-[13px] opacity-80">
              {arsip.filter((a) => a.tahun === t).length} konten
            </span>
          </button>
        ))}
      </nav>

      <div className="flex min-w-0 flex-[999_1_300px] flex-col gap-4">
        <div
          role="group"
          aria-label="Kategori"
          className="flex flex-wrap gap-2"
        >
          {daftarKategori.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === kategori}
              onClick={() => setKategori(k)}
              className={cn(
                "min-h-10 rounded-full border px-4 text-[13px] font-semibold transition-colors",
                k === kategori
                  ? "border-brand bg-brand text-white"
                  : "border-line-strong bg-white text-ink hover:border-brand",
              )}
            >
              {k}
            </button>
          ))}
        </div>

        {tampil.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tampil.map((a) => (
              <article
                key={a.id}
                className="flex animate-muncul items-center gap-3.5 overflow-hidden rounded-2xl border border-line bg-white p-3.5"
              >
                <Placeholder
                  label="[Foto]"
                  ikon={false}
                  className="h-18 w-22 shrink-0 rounded-lg"
                />
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-idle-soft px-2.5 py-0.5 text-xs font-bold text-idle">
                    {a.kategori}
                  </span>
                  <h2 className="mt-1.5 font-bold text-brand-dark">
                    {a.judul}
                  </h2>
                  <div className="text-[13px] text-muted">
                    Diarsipkan {a.diarsipkan}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Card className="animate-muncul p-8 text-center text-[15px] text-muted">
            Belum ada arsip {kategori} untuk tahun {tahun}.
          </Card>
        )}
      </div>
    </section>
  );
}
