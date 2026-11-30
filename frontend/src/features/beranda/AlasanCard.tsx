"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import type { Alasan } from "@/data/beranda";
import { cn } from "@/lib/cn";

export default function AlasanCard({ alasan }: { alasan: Alasan }) {
  const [buka, setBuka] = useState(false);
  const idIsi = `alasan-${alasan.no}`;

  return (
    <Card className="flex flex-col gap-4 p-7 transition-shadow hover:shadow-[0_14px_30px_-18px_rgba(20,53,45,.35)] md:p-8">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="font-serif text-[40px] leading-none font-bold text-gold"
        >
          {alasan.no}
        </span>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-[.1em] text-brand uppercase">
            {alasan.label}
          </span>
          <h3 className="text-[19px] leading-snug text-brand-dark">
            {alasan.judul}
          </h3>
        </div>
      </div>

      <p className="text-[15px] leading-relaxed text-muted">{alasan.ringkas}</p>

      <div
        id={idIsi}
        inert={!buka}
        className={cn(
          "grid transition-[grid-template-rows,margin] duration-300",
          buka ? "grid-rows-[1fr]" : "-mb-4 grid-rows-[0fr]",
        )}
      >
        <p className="min-h-0 overflow-hidden text-[15px] leading-relaxed text-muted">
          {alasan.lengkap}
        </p>
      </div>

      <p className="border-l-[3px] border-gold pl-4 text-[15px] leading-relaxed font-semibold text-brand-dark">
        {alasan.kutipan}
      </p>

      <button
        type="button"
        aria-expanded={buka}
        aria-controls={idIsi}
        onClick={() => setBuka(!buka)}
        className="mt-auto min-h-11 self-start text-[15px] font-semibold text-brand hover:text-brand-dark"
      >
        {buka ? "Tampilkan lebih sedikit" : "Baca selengkapnya"}
      </button>
    </Card>
  );
}
