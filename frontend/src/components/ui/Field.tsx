import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const gayaInput =
  "w-full min-h-12 rounded-xl border bg-white px-3.5 text-[15px] text-ink outline-none transition-shadow focus:border-brand focus:ring-2 focus:ring-brand/30";

/** Label, isi, lalu petunjuk atau pesan kesalahan di bawahnya. */
export function Field({
  id,
  label,
  petunjuk,
  galat,
  className,
  children,
}: {
  id: string;
  label: string;
  petunjuk?: string;
  galat?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-brand-dark">
        {label}
      </label>
      {children}
      {galat ? (
        <span
          id={`${id}-galat`}
          role="alert"
          className="text-[13px] font-semibold text-danger"
        >
          {galat}
        </span>
      ) : (
        petunjuk && (
          <span className="text-[13px] wrap-anywhere text-muted">
            {petunjuk}
          </span>
        )
      )}
    </div>
  );
}

export function Input({
  galat,
  className,
  ...sisa
}: ComponentProps<"input"> & { galat?: boolean }) {
  return (
    <input
      aria-invalid={galat || undefined}
      aria-describedby={galat && sisa.id ? `${sisa.id}-galat` : undefined}
      className={cn(
        gayaInput,
        galat ? "border-danger" : "border-line-strong",
        className,
      )}
      {...sisa}
    />
  );
}

export function Textarea({
  galat,
  className,
  ...sisa
}: ComponentProps<"textarea"> & { galat?: boolean }) {
  return (
    <textarea
      aria-invalid={galat || undefined}
      aria-describedby={galat && sisa.id ? `${sisa.id}-galat` : undefined}
      className={cn(
        gayaInput,
        "py-2.5 leading-relaxed",
        galat ? "border-danger" : "border-line-strong",
        className,
      )}
      {...sisa}
    />
  );
}

export function Select({ className, ...sisa }: ComponentProps<"select">) {
  return (
    <select
      className={cn(gayaInput, "border-line-strong", className)}
      {...sisa}
    />
  );
}
