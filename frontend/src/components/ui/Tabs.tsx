"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tab = { kunci: string; label: ReactNode };

const gaya = {
  pil: {
    daftar: "flex flex-wrap gap-2",
    dasar:
      "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors md:px-4.5",
    aktif: "border-brand-dark bg-brand-dark text-white",
    biasa: "border-line-strong bg-white text-ink hover:border-brand",
  },
  pilKecil: {
    daftar: "flex flex-wrap gap-2",
    dasar:
      "min-h-[38px] rounded-full border px-3.5 text-[13px] font-semibold transition-colors",
    aktif: "border-brand-dark bg-brand-dark text-white",
    biasa: "border-line bg-white text-ink hover:border-brand",
  },
  garis: {
    daftar: "flex gap-1 overflow-x-auto border-b border-line",
    dasar:
      "min-h-11 shrink-0 border-b-[3px] px-3 text-sm font-semibold whitespace-nowrap transition-colors md:px-4",
    aktif: "border-brand text-brand-dark",
    biasa: "border-transparent text-muted hover:text-brand-dark",
  },
};

/** Tab dengan navigasi panah kiri/kanan. Panelnya memakai id `${id}-panel`. */
export function Tabs({
  id,
  label,
  tabs,
  aktif,
  onPilih,
  variant = "pil",
  className,
}: {
  id: string;
  label: string;
  tabs: Tab[];
  aktif: string;
  onPilih: (kunci: string) => void;
  variant?: keyof typeof gaya;
  className?: string;
}) {
  const daftar = useRef<HTMLDivElement>(null);
  const g = gaya[variant];

  function tekan(e: KeyboardEvent) {
    const arah =
      e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : undefined;
    if (!arah) return;
    e.preventDefault();
    const kini = tabs.findIndex((t) => t.kunci === aktif);
    const tuju = (kini + arah + tabs.length) % tabs.length;
    onPilih(tabs[tuju].kunci);
    daftar.current?.querySelectorAll<HTMLElement>("[role=tab]")[tuju]?.focus();
  }

  return (
    <div
      ref={daftar}
      role="tablist"
      aria-label={label}
      onKeyDown={tekan}
      className={cn(g.daftar, className)}
    >
      {tabs.map((t) => {
        const dipilih = t.kunci === aktif;
        return (
          <button
            key={t.kunci}
            id={`${id}-${t.kunci}`}
            type="button"
            role="tab"
            aria-selected={dipilih}
            aria-controls={`${id}-panel`}
            tabIndex={dipilih ? 0 : -1}
            onClick={() => onPilih(t.kunci)}
            className={cn(g.dasar, dipilih ? g.aktif : g.biasa)}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({
  id,
  aktif,
  className,
  children,
}: {
  id: string;
  aktif: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      key={aktif}
      id={`${id}-panel`}
      role="tabpanel"
      aria-labelledby={`${id}-${aktif}`}
      className={cn("animate-muncul", className)}
    >
      {children}
    </div>
  );
}
