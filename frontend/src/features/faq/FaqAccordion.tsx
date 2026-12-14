"use client";

import { useState } from "react";
import Muat from "@/components/Muat";
import { cn } from "@/lib/cn";
import { useKontenTerbit } from "@/services/konten";
import type { Konten } from "@/services/tipe";

export default function FaqAccordion() {
  const keadaan = useKontenTerbit("faq");
  return (
    <Muat {...keadaan} kosong="Belum ada pertanyaan." className="mt-7">
      {(faq) => <Daftar faq={faq} />}
    </Muat>
  );
}

function Daftar({ faq }: { faq: Konten[] }) {
  const [buka, setBuka] = useState<number | null>(0);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      {faq.map((f, i) => {
        const terbuka = buka === i;
        // Di Kelola konten, satu baris = satu poin jawaban.
        const poin = f.isi.split("\n").filter((b) => b.trim());
        return (
          <div
            key={f.id}
            className="border-b border-line-soft last:border-b-0"
          >
            <h2 className="text-base">
              <button
                type="button"
                id={`faq-tanya-${i}`}
                aria-expanded={terbuka}
                aria-controls={`faq-jawab-${i}`}
                onClick={() => setBuka(terbuka ? null : i)}
                className="flex min-h-15 w-full items-center justify-between gap-4 px-5 py-3.5 text-left font-bold text-brand-dark transition-colors hover:bg-mint focus-visible:-outline-offset-2"
              >
                <span className="min-w-0 wrap-anywhere">{f.judul}</span>
                <span
                  aria-hidden="true"
                  className="text-[22px] leading-none text-brand"
                >
                  {terbuka ? "−" : "+"}
                </span>
              </button>
            </h2>
            <div
              id={`faq-jawab-${i}`}
              role="region"
              aria-labelledby={`faq-tanya-${i}`}
              inert={!terbuka}
              className={cn(
                "grid transition-[grid-template-rows] duration-300",
                terbuka ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="px-5 pt-1 pb-4.5 text-[15px] leading-relaxed wrap-anywhere text-muted">
                  {poin.length > 1 ? (
                    <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-brand">
                      {poin.map((p, n) => (
                        <li key={n}>{p}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{poin[0]}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
