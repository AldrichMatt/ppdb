"use client";

import { Panel } from "@/components/AdminUi";
import { cn } from "@/lib/cn";
import { ribuan } from "@/lib/format";
import { muatanKunjungan } from "@/services/data";
import { useMuatan } from "@/services/koleksi";
import BelumTersedia from "./BelumTersedia";

const TINGGI_MAKS = 130; // piksel, untuk bulan dengan kunjungan terbanyak
const TINGGI_MIN = 6;

export default function GrafikKunjungan() {
  const { data, memuat, galat, belumAda } = useMuatan(muatanKunjungan);
  if (galat && !data)
    return (
      <BelumTersedia
        judul="Statistik kunjungan"
        pesan={galat}
        belumAda={belumAda}
        cobaLagi={() => muatanKunjungan.muatUlang(false)}
      />
    );
  const kunjungan = data ?? [];
  const puncak = Math.max(1, ...kunjungan.map((k) => k.jumlah));

  return (
    <Panel>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base text-brand-dark">
          Kunjungan website per bulan
        </h2>
        <span className="text-xs whitespace-nowrap text-muted">
          halaman publik
        </span>
      </div>
      {memuat && !data && (
        <div
          aria-busy="true"
          className="mx-auto h-[170px] max-w-[520px] animate-pulse rounded-xl bg-line-soft"
        />
      )}
      <ol
        aria-label="Grafik kunjungan website per bulan"
        className="mx-auto flex max-w-[520px] items-end gap-1.5 pt-2"
      >
        {kunjungan.map((k, i) => {
          const terakhir = i === kunjungan.length - 1;
          return (
            <li
              key={k.bulan}
              title={`${k.bulan}: ${ribuan(k.jumlah)} kunjungan`}
              className={cn(
                "group flex flex-1 flex-col items-center",
                terakhir ? "text-brand-dark" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "mb-1.5 text-xs tabular-nums",
                  terakhir ? "font-bold" : "font-semibold",
                )}
              >
                {ribuan(k.jumlah)}
              </span>
              <span className="flex w-[calc(100%+6px)] justify-center border-b border-line">
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-full max-w-12 rounded-t-md transition-colors group-hover:bg-brand-mid",
                    terakhir ? "bg-brand" : "bg-[#BFDCCF]",
                  )}
                  style={{
                    height: Math.max(
                      TINGGI_MIN,
                      (k.jumlah / puncak) * TINGGI_MAKS,
                    ),
                  }}
                />
              </span>
              <span
                className={cn("mt-1.5 text-[11px]", terakhir && "font-bold")}
              >
                {k.bulan}
              </span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
