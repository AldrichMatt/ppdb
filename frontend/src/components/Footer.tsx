"use client";

import Link from "next/link";
import { useKontak } from "@/features/kontak/useKontak";

const tautan = [
  { href: "/profil", label: "Profil" },
  { href: "/ppdb", label: "SPMB" },
  { href: "/faq", label: "FAQ & Kontak" },
];

export default function Footer() {
  const sekolah = useKontak();
  return (
    <footer className="mt-20 border-t-4 border-gold bg-brand-dark text-sage">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 pt-14 pb-10 sm:grid-cols-2 md:px-8 lg:grid-cols-3">
        <div>
          <div className="font-serif text-xl font-bold text-white">
            {sekolah.nama}
          </div>
          <p className="mt-1 max-w-xs text-sm leading-7 wrap-anywhere">
            {sekolah.alamat}
            <br />
            <a
              href={sekolah.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold hover:text-white"
            >
              Lihat di Google Maps →
            </a>
          </p>
        </div>

        <div>
          <div className="font-bold text-white">Kontak</div>
          <p className="text-sm leading-8">
            WhatsApp Humas SPMB:{" "}
            <a
              href={sekolah.waHumasLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sage underline-offset-2 hover:text-white hover:underline"
            >
              {sekolah.waHumas}
            </a>
            <br />
            Jam layanan: {sekolah.jamLayanan}
          </p>
          <span className="flex flex-col items-start text-sm leading-8">
            {sekolah.sosial.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sage underline-offset-2 hover:text-white hover:underline"
              >
                {s.akun ? `${s.nama}: ${s.akun}` : s.nama}
                <span className="sr-only"> (buka di tab baru)</span>
              </a>
            ))}
          </span>
        </div>

        <div>
          <div className="font-bold text-white">Tautan</div>
          <p className="flex flex-col items-start text-sm leading-8">
            {tautan.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="text-sage underline-offset-2 hover:text-white hover:underline"
              >
                {t.label}
              </Link>
            ))}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <div className="border-t border-brand-line pt-4 pb-6 text-[13px]">
          © 2026 {sekolah.namaLengkap}
        </div>
      </div>
    </footer>
  );
}
