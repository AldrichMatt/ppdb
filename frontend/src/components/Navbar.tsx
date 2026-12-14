"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Logo from "./Logo";
import { Menu, Tutup } from "./Icons";
import { menuUtama, sekolah } from "@/data/sekolah";
import { cn } from "@/lib/cn";

export default function Navbar() {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const aktif = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const tutup = () => setBuka(false);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <a
        href="#isi"
        className="sr-only rounded-lg bg-brand px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-40"
      >
        Langsung ke isi
      </a>
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 md:px-8">
        <Link
          href="/"
          onNavigate={tutup}
          className="flex items-center gap-3 no-underline"
        >
          <Logo />
          <span>
            <span className="block font-serif text-lg font-bold text-brand-dark">
              {sekolah.nama}
            </span>
            <span className="block text-xs text-muted">{sekolah.lokasi}</span>
          </span>
        </Link>

        <nav
          aria-label="Menu utama"
          className="hidden items-center gap-6 lg:flex"
        >
          {menuUtama.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={aktif(m.href) ? "page" : undefined}
              className={cn(
                "relative inline-flex min-h-11 items-center text-[15px] font-semibold no-underline transition-colors after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-200",
                aktif(m.href)
                  ? "text-brand after:scale-x-100"
                  : "text-ink after:scale-x-0 hover:text-brand hover:after:scale-x-100",
              )}
            >
              {m.label}
            </Link>
          ))}
          <Link
            href="/ppdb"
            aria-current={aktif("/ppdb") ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 font-semibold text-white no-underline transition-colors hover:bg-brand-700 hover:text-white"
          >
            SPMB
          </Link>
        </nav>

        <button
          type="button"
          aria-expanded={buka}
          aria-controls="menu-hp"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          onClick={() => setBuka(!buka)}
          className="flex size-11 items-center justify-center rounded-lg border border-line-strong bg-white text-brand-dark lg:hidden"
        >
          {buka ? <Tutup size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {buka && (
        <nav
          id="menu-hp"
          aria-label="Menu utama"
          className="absolute inset-x-0 top-full flex animate-muncul flex-col gap-1 border-b border-line bg-white px-4 pt-2 pb-5 shadow-[0_24px_40px_-24px_rgba(20,53,45,.45)] lg:hidden"
        >
          {menuUtama.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              onNavigate={tutup}
              onClick={tutup}
              aria-current={aktif(m.href) ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center rounded-xl px-3.5 font-semibold no-underline",
                aktif(m.href)
                  ? "bg-mint text-brand"
                  : "text-ink hover:bg-mist hover:text-brand",
              )}
            >
              {m.label}
            </Link>
          ))}
          <Link
            href="/ppdb"
            onClick={tutup}
            className="mt-2 flex min-h-12 items-center justify-center rounded-xl bg-brand font-semibold text-white no-underline hover:bg-brand-700 hover:text-white"
          >
            SPMB
          </Link>
        </nav>
      )}
    </header>
  );
}
