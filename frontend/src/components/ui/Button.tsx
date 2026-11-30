import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const varian = {
  primary:
    "bg-brand border-brand text-white hover:bg-brand-700 hover:border-brand-700 hover:text-white",
  outline: "bg-white border-brand text-brand hover:bg-mint hover:text-brand",
  gold: "bg-gold border-gold text-brand-dark hover:brightness-95 hover:text-brand-dark",
  ghostLight:
    "bg-transparent border-sage text-white hover:bg-white/10 hover:text-white",
  dark: "bg-brand-dark border-brand-dark text-white hover:bg-black hover:text-white",
  outlineDark:
    "bg-transparent border-brand-dark text-brand-dark hover:bg-black/5 hover:text-brand-dark",
  danger:
    "bg-white border-danger-line text-danger hover:bg-danger-soft hover:text-danger",
};

const ukuran = {
  md: "min-h-12 rounded-xl px-5 text-[15px]",
  sm: "min-h-9 rounded-lg px-3 text-[13px]",
};

type Gaya = {
  variant?: keyof typeof varian;
  size?: keyof typeof ukuran;
  className?: string;
};

export function gayaTombol({
  variant = "primary",
  size = "md",
  className,
}: Gaya) {
  return cn(
    "inline-flex items-center justify-center gap-2 border-[1.5px] text-center font-semibold no-underline transition-[background-color,border-color,filter] duration-150",
    ukuran[size],
    varian[variant],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...sisa
}: Gaya & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={gayaTombol({
        variant,
        size,
        className: cn(
          "disabled:cursor-not-allowed disabled:opacity-40 disabled:grayscale-[40%]",
          className,
        ),
      })}
      {...sisa}
    />
  );
}

/** Tautan bergaya tombol. `mati` menampilkan tombol pudar yang tidak bisa diklik. */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  mati = false,
  luar = false,
  children,
}: Gaya & {
  href: string;
  mati?: boolean;
  luar?: boolean;
  children: ReactNode;
}) {
  const gaya = gayaTombol({ variant, size, className });
  if (mati) {
    return (
      <span
        role="link"
        aria-disabled="true"
        title="Belum tersedia"
        className={cn(gaya, "cursor-not-allowed opacity-40 grayscale-[40%]")}
      >
        {children}
      </span>
    );
  }
  if (luar) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={gaya}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={gaya}>
      {children}
    </Link>
  );
}
