import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Kartu putih halaman publik dan halaman SPMB. */
export function Card({ className, ...sisa }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-white",
        className,
      )}
      {...sisa}
    />
  );
}
