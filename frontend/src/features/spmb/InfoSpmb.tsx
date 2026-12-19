"use client";

import { Card } from "@/components/ui/Card";
import { kartuBiaya, syaratLain, syaratUsia, totalBiaya } from "@/data/spmb";
import { cn } from "@/lib/cn";
import { rupiah } from "@/lib/format";
import { usePengaturanSpmb } from "@/services/spmb";
import GalatSpmb from "./GalatSpmb";

// Bagian halaman Info SPMB yang isinya diubah admin di Pengaturan SPMB.

export function TahunAjaran({ strip = false }: { strip?: boolean }) {
  const { pengaturan: p, memuat } = usePengaturanSpmb();
  return (
    <span className={cn(memuat && "invisible")}>
      {strip ? p.tahunAjaran.replace("/", "–") : p.tahunAjaran}
    </span>
  );
}

export function Kuota() {
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  // Bila data tidak bisa dimuat, angka diganti tanda – supaya kalimat tetap utuh.
  if (galat || belumDiatur) return <span>–</span>;
  return <span className={cn(memuat && "invisible")}>{p.kuota}</span>;
}

export function DaftarSyarat() {
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  if (galat || belumDiatur) return <GalatSpmb className="mt-5.5" />;
  return (
    <div
      className={cn(
        "mt-5.5 grid gap-4 md:grid-cols-3",
        memuat && "invisible",
      )}
    >
      {[syaratUsia(p), ...syaratLain].map((s) => (
        <Card key={s.judul} className="p-6 text-[15px] leading-relaxed">
          <h3 className="font-bold text-brand-dark">{s.judul}</h3>
          <p className="mt-1 text-muted">{s.isi}</p>
        </Card>
      ))}
    </div>
  );
}

export function DaftarBiaya() {
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  if (galat || belumDiatur) return <GalatSpmb className="mt-6" />;
  return (
    <div
      className={cn("mt-6 grid gap-4 md:grid-cols-3", memuat && "invisible")}
    >
      {kartuBiaya(p.biaya).map((b) => (
        <div
          key={b.judul}
          className={cn(
            "flex flex-col rounded-2xl border p-6",
            b.utama ? "border-brand/30 bg-mint" : "border-line bg-white",
          )}
        >
          <h3 className="text-xs font-bold tracking-[.1em] text-brand uppercase">
            {b.judul}
          </h3>
          <div className="mt-1.5 text-[28px] leading-tight font-bold text-brand-dark tabular-nums">
            {rupiah(totalBiaya(b))}
          </div>
          <div className="mt-1 text-[13px] text-muted">{b.waktu}</div>
          <dl className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
            {b.rincian.map((r) => (
              <div
                key={r.nama}
                className="flex items-baseline justify-between gap-3 text-sm"
              >
                <dt className="text-ink">
                  {r.nama}
                  {r.ket && (
                    <span className="block text-xs text-muted">{r.ket}</span>
                  )}
                </dt>
                <dd className="shrink-0 font-semibold tabular-nums">
                  {rupiah(r.nilai)}
                </dd>
              </div>
            ))}
          </dl>
          {b.peringatan && (
            <p className="mt-auto pt-4 text-xs font-semibold text-danger">
              {b.peringatan}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
