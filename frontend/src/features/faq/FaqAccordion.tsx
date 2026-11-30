"use client";

import { useState } from "react";
import { faq } from "@/data/faq";
import { cn } from "@/lib/cn";

export default function FaqAccordion() {
  const [buka, setBuka] = useState<number | null>(0);

  return (
    <div className="mt-7 overflow-hidden rounded-2xl border border-line bg-white">
      {faq.map((f, i) => {
        const terbuka = buka === i;
        return (
          <div
            key={f.tanya}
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
                <span>{f.tanya}</span>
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
                <div className="px-5 pt-1 pb-4.5 text-[15px] leading-relaxed text-muted">
                  {f.teks && <p>{f.teks}</p>}
                  {f.poin && (
                    <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-brand">
                      {f.poin.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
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
