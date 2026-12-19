"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Tutup } from "./Icons";
import { LogoKotak } from "./Logo";
import { cn } from "@/lib/cn";
import { keluar, useSesi } from "@/services/sesi";

const grup: {
  judul?: string;
  isi: { href: string; label: string; juga?: string }[];
}[] = [
  { isi: [{ href: "/admin", label: "Dashboard" }] },
  { judul: "Konten", isi: [{ href: "/admin/konten", label: "Kelola konten" }] },
  {
    judul: "SPMB",
    isi: [
      { href: "/admin/ppdb/pengaturan", label: "Pengaturan SPMB" },
      { href: "/admin/ppdb/pendaftar", label: "Data pendaftar" },
    ],
  },
  {
    judul: "Sistem",
    isi: [{ href: "/admin/akun", label: "Akun & log", juga: "/admin/log" }],
  },
];

const gayaTautan =
  "flex min-h-11 items-center rounded-lg px-3 text-sm no-underline transition-colors";
const gayaBiasa =
  "font-medium text-[#D3E2DB] hover:bg-brand-hover hover:text-white";

function MenuAdmin({ onPilih }: { onPilih?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { pengguna } = useSesi();

  async function keluarPanel() {
    onPilih?.();
    await keluar();
    router.replace("/admin/login");
  }
  const aktif = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <nav
      aria-label="Menu admin"
      className="flex min-h-full flex-col gap-0.5 bg-brand-dark px-3.5 py-5"
    >
      <div className="flex items-center gap-2.5 px-2 pb-3.5">
        <LogoKotak />
        <div>
          <div className="text-[15px] font-bold text-white">Panel Admin</div>
          <div className="text-xs text-sage-dim">SDIT Al-Hidayah</div>
        </div>
      </div>

      {grup.map((g) => (
        <div key={g.judul ?? "utama"} className="flex flex-col gap-0.5">
          {g.judul && (
            <div className="px-3 pt-4 pb-1.5 text-[11px] font-bold tracking-[.12em] text-[#8FB3A4] uppercase">
              {g.judul}
            </div>
          )}
          {g.isi.map((m) => {
            const dipilih = aktif(m.href) || (!!m.juga && aktif(m.juga));
            return (
              <Link
                key={m.href}
                href={m.href}
                onClick={onPilih}
                aria-current={dipilih ? "page" : undefined}
                className={cn(
                  gayaTautan,
                  dipilih
                    ? "bg-brand-mid font-semibold text-white hover:text-white"
                    : gayaBiasa,
                )}
              >
                {m.label}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="min-h-6 flex-1" />
      {pengguna && (
        <div className="px-3 pb-2 text-xs wrap-anywhere text-sage-dim">
          Masuk sebagai <b className="text-white">{pengguna.nama}</b>
        </div>
      )}
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(gayaTautan, gayaBiasa)}
      >
        Lihat website ↗
      </a>
      <button
        type="button"
        onClick={keluarPanel}
        className={cn(gayaTautan, gayaBiasa, "w-full text-left")}
      >
        Keluar
      </button>
    </nav>
  );
}

export default function AdminSidebar() {
  const [buka, setBuka] = useState(false);

  return (
    <>
      <aside className="hidden w-60 shrink-0 bg-brand-dark lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <MenuAdmin />
        </div>
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between bg-brand-dark px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <LogoKotak ukuran={32} />
          <span className="font-bold text-white">Panel Admin</span>
        </div>
        <button
          type="button"
          aria-expanded={buka}
          aria-controls="menu-admin-hp"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          onClick={() => setBuka(!buka)}
          className="flex size-11 items-center justify-center rounded-lg text-white hover:bg-brand-hover"
        >
          {buka ? <Tutup size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {buka && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setBuka(false)}
            className="absolute inset-0 bg-black/45"
          />
          <div
            id="menu-admin-hp"
            className="absolute inset-y-0 left-0 w-72 max-w-[85%] animate-muncul overflow-y-auto bg-brand-dark"
          >
            <MenuAdmin onPilih={() => setBuka(false)} />
          </div>
        </div>
      )}
    </>
  );
}
