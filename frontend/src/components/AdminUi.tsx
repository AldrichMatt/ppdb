import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Judul halaman admin dengan tombol aksi di kanan. */
export function AdminJudul({
  atas,
  judul,
  children,
}: {
  atas: ReactNode;
  judul: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="min-h-5 text-sm text-muted">{atas}</div>
        <h1 className="mt-1 font-serif text-[26px] leading-tight font-bold text-brand-dark">
          {judul}
        </h1>
      </div>
      {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
    </div>
  );
}

/** Kartu putih panel admin. */
export function Panel({ className, ...sisa }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-2xl border border-line bg-white p-5", className)}
      {...sisa}
    />
  );
}

/** Bar horizontal 0–100%. */
export function Bar({
  persen,
  warna = "var(--color-brand)",
  tinggi = "h-3",
}: {
  persen: number;
  warna?: string;
  tinggi?: string;
}) {
  return (
    <div
      className={cn("overflow-hidden rounded-full bg-line-soft", tinggi)}
      aria-hidden="true"
    >
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${persen}%`, background: warna }}
      />
    </div>
  );
}

export function Th({ className, ...sisa }: ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-line px-3 py-2.5 text-left text-xs font-semibold text-muted",
        className,
      )}
      {...sisa}
    />
  );
}

export function Td({ className, ...sisa }: ComponentProps<"td">) {
  return (
    <td
      className={cn("border-b border-line-soft p-3 align-middle", className)}
      {...sisa}
    />
  );
}
