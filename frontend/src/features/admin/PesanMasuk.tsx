"use client";

import { useState } from "react";
import { AdminJudul, Panel } from "@/components/AdminUi";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { pesanMasuk, type StatusPesan } from "@/data/admin";
import { cn } from "@/lib/cn";

const daftarFilter = [
  "Semua",
  "Belum dibaca",
  "Sudah dibaca",
  "Sudah ditindaklanjuti",
] as const;

export default function PesanMasuk() {
  const [pesan, setPesan] = useState(pesanMasuk);
  const [filter, setFilter] =
    useState<(typeof daftarFilter)[number]>("Semua");
  const [idPilih, setIdPilih] = useState(pesanMasuk[0].id);

  const tampil = pesan.filter((p) => filter === "Semua" || p.status === filter);
  const dipilih = tampil.find((p) => p.id === idPilih) ?? tampil[0];
  const belum = pesan.filter((p) => p.status === "Belum dibaca").length;
  const tandai = (status: StatusPesan) =>
    setPesan(pesan.map((p) => (p === dipilih ? { ...p, status } : p)));

  return (
    <>
      <AdminJudul atas={`${belum} belum dibaca`} judul="Pesan masuk" />

      <div
        role="group"
        aria-label="Filter pesan"
        className="flex flex-wrap gap-2"
      >
        {daftarFilter.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
            className={cn(
              "min-h-10 rounded-full border px-3.5 text-[13px] font-semibold transition-colors",
              f === filter
                ? "border-brand-dark bg-brand-dark text-white"
                : "border-line bg-white text-ink hover:border-brand",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-4.5">
        <section className="min-w-0 flex-[1_1_360px] rounded-2xl border border-line bg-white p-2">
          {tampil.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p === dipilih}
              onClick={() => setIdPilih(p.id)}
              className={cn(
                "flex w-full flex-col items-start gap-1.5 rounded-xl px-4 py-3.5 text-left text-sm transition-colors",
                p === dipilih ? "bg-mint" : "hover:bg-mist",
              )}
            >
              <span className="flex w-full justify-between gap-3">
                <span
                  className={cn(
                    "flex items-center gap-2",
                    p.status === "Belum dibaca" ? "font-bold" : "font-semibold",
                  )}
                >
                  {p.status === "Belum dibaca" && (
                    <span className="size-2 rounded-full bg-info" />
                  )}
                  [Nama pengirim]
                </span>
                <span className="text-[13px] text-muted">{p.waktu}</span>
              </span>
              <span className="text-[13px] text-muted">
                [Cuplikan pesan dari formulir kontak]
              </span>
              <StatusBadge label={p.status} />
            </button>
          ))}
          {tampil.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted">
              Tidak ada pesan dengan status ini.
            </p>
          )}
        </section>

        {dipilih && (
          <Panel className="flex min-w-0 flex-[2_1_420px] flex-col gap-4 max-sm:basis-full">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] text-brand-dark">[Nama pengirim]</h2>
                <p className="text-[13px] text-muted">
                  Dikirim dari formulir kontak · [tanggal, jam]
                </p>
              </div>
              <StatusBadge label={dipilih.status} />
            </div>
            <div className="text-sm">
              <div className="text-[13px] text-muted">Nomor WhatsApp</div>
              <div className="font-semibold text-brand-dark">08xxxxxxxxxx</div>
            </div>
            <div className="text-sm">
              <div className="text-[13px] text-muted">Pesan</div>
              <p className="leading-relaxed">
                [Isi pesan lengkap dari pengunjung]
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 border-t border-line-soft pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={dipilih.status !== "Belum dibaca"}
                onClick={() => tandai("Sudah dibaca")}
              >
                Tandai sudah dibaca
              </Button>
              <Button
                size="sm"
                disabled={dipilih.status === "Sudah ditindaklanjuti"}
                onClick={() => tandai("Sudah ditindaklanjuti")}
              >
                Tandai sudah ditindaklanjuti
              </Button>
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
