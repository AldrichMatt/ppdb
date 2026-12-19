"use client";

import Link from "next/link";
import Muat from "@/components/Muat";
import Placeholder from "@/components/Placeholder";
import { LabelKategori } from "@/features/berita/LabelKategori";
import { cn } from "@/lib/cn";
import { tanggalPanjang, tanggalWib } from "@/lib/format";
import { useKontenTerbit, useProfil } from "@/services/konten";

// Bagian Beranda yang isinya diubah admin lewat Kelola konten.

/** Banner terbit dengan urutan terkecil. */
export function FotoBanner({ className }: { className?: string }) {
  const { data, memuat } = useKontenTerbit("banner");
  return (
    <Placeholder
      label={data[0]?.foto ? data[0].judul : "[Foto kegiatan siswa]"}
      src={data[0]?.foto?.src}
      gelap
      className={cn(memuat && "invisible", className)}
    />
  );
}

export function FotoKepala({ className }: { className?: string }) {
  const { profil, memuat } = useProfil();
  const foto = profil?.fotoKepala;
  return (
    <Placeholder
      label={foto ? "Foto kepala sekolah" : "[Foto kepala sekolah]"}
      src={foto?.src}
      className={cn(memuat && "invisible", className)}
    />
  );
}

export function NamaKepala({ className }: { className?: string }) {
  const { profil, memuat } = useProfil();
  if (!memuat && !profil?.kepalaSekolah) return null;
  return (
    <p className={cn(memuat && "invisible", className)}>
      {profil?.kepalaSekolah ?? "\u00a0"}
    </p>
  );
}

const JUMLAH_BERITA = 3;

export function BeritaTerbaru() {
  const { data, ...keadaan } = useKontenTerbit("berita");
  return (
    <Muat
      {...keadaan}
      data={data.slice(0, JUMLAH_BERITA)}
      kosong="Belum ada berita."
      className="mt-7"
    >
      {(berita) => (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {berita.map((b) => (
            <Link
              key={b.id}
              href="/berita"
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white no-underline kartu-hover"
            >
              <Placeholder
                label={b.foto ? b.judul : "[Foto berita]"}
                src={b.foto?.src}
                className="h-[190px] w-full"
              />
              <div className="flex flex-col gap-2 p-5">
                <LabelKategori>{b.tambahan}</LabelKategori>
                <h3 className="text-lg leading-snug wrap-anywhere text-brand-dark">
                  {b.judul}
                </h3>
                <span className="text-[13px] text-muted">
                  {tanggalPanjang(tanggalWib(b.terbitPada ?? b.diubah))}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Muat>
  );
}

const JUMLAH_FAQ = 3;

export function FaqRingkas() {
  const { data, ...keadaan } = useKontenTerbit("faq");
  return (
    <Muat
      {...keadaan}
      data={data.slice(0, JUMLAH_FAQ)}
      kosong="Belum ada pertanyaan."
      className="mt-6"
    >
      {(faq) => (
        <div className="grid gap-3 md:grid-cols-3">
          {faq.map((f) => (
            <Link
              key={f.id}
              href="/faq"
              className="flex justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4.5 font-semibold text-brand-dark no-underline kartu-hover"
            >
              <span className="min-w-0 wrap-anywhere">{f.judul}</span>
              <span aria-hidden="true" className="text-brand">
                →
              </span>
            </Link>
          ))}
        </div>
      )}
    </Muat>
  );
}
