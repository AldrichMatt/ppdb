"use client";

import { useState } from "react";
import Muat from "@/components/Muat";
import Placeholder from "@/components/Placeholder";
import { cn } from "@/lib/cn";
import { tanggalPanjang, tanggalWib } from "@/lib/format";
import { koleksiKonten } from "@/services/data";
import { useKoleksi } from "@/services/koleksi";
import type { Konten } from "@/services/tipe";
import DialogBaca from "./DialogBaca";

type Kategori = "Galeri" | "Prestasi" | "Berita";
type Arsip = { kategori: Kategori; konten: Konten; tahun: number; ket: string };

const daftarKategori = ["Semua", "Galeri", "Prestasi", "Berita"] as const;

/** Dikelompokkan menurut tahun terbit; galeri menurut tahun kegiatannya. */
function susun(kategori: Kategori, data: Konten[]): Arsip[] {
  return data
    .filter((k) => k.status === "Arsip")
    .map((konten) => {
      const tanggal =
        (kategori === "Galeri" && konten.tambahan) ||
        tanggalWib(konten.terbitPada ?? konten.diubah);
      const diarsipkan = tanggalWib(konten.diarsipkan ?? konten.diubah);
      return {
        kategori,
        konten,
        tahun: Number(tanggal.slice(0, 4)),
        ket: `Diarsipkan ${tanggalPanjang(diarsipkan)}`,
      };
    });
}

export default function ArsipFilter() {
  const galeri = useKoleksi(koleksiKonten.galeri);
  const prestasi = useKoleksi(koleksiKonten.prestasi);
  const berita = useKoleksi(koleksiKonten.berita);
  const [pilihan, setPilihan] = useState<number | null>(null);
  const [kategori, setKategori] =
    useState<(typeof daftarKategori)[number]>("Semua");
  const [baca, setBaca] = useState<Arsip | null>(null);

  const arsip = [
    ...susun("Galeri", galeri.data),
    ...susun("Prestasi", prestasi.data),
    ...susun("Berita", berita.data),
  ].sort((a, b) =>
    (b.konten.diarsipkan ?? "").localeCompare(a.konten.diarsipkan ?? ""),
  );
  const memuat = galeri.memuat || prestasi.memuat || berita.memuat;
  const galat = galeri.galat ?? prestasi.galat ?? berita.galat;
  const daftarTahun = [...new Set(arsip.map((a) => a.tahun))].sort(
    (a, b) => b - a,
  );
  const tahun =
    daftarTahun.find((t) => t === pilihan) ?? daftarTahun.at(0) ?? null;
  const tampil = arsip.filter(
    (a) =>
      a.tahun === tahun && (kategori === "Semua" || a.kategori === kategori),
  );

  function cobaLagi() {
    koleksiKonten.galeri.cobaLagi();
    koleksiKonten.prestasi.cobaLagi();
    koleksiKonten.berita.cobaLagi();
  }

  return (
    <section className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-7 px-4 pt-8 md:px-8">
      {daftarTahun.length > 0 && (
        <nav
          aria-label="Pilih tahun"
          className={cn(
            "flex w-full flex-row gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-2 md:w-52 md:flex-col",
            memuat && "invisible",
          )}
        >
          {daftarTahun.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === tahun}
              onClick={() => setPilihan(t)}
              className={cn(
                "flex min-h-12 shrink-0 items-center justify-between gap-4 rounded-xl px-4 text-left text-[15px] font-semibold",
                t === tahun
                  ? "bg-brand-dark text-white"
                  : "text-ink hover:bg-mist",
              )}
            >
              <span>{t}</span>
              <span className="text-[13px] opacity-80">
                {arsip.filter((a) => a.tahun === t).length} konten
              </span>
            </button>
          ))}
        </nav>
      )}

      <div className="flex min-w-0 flex-[999_1_300px] flex-col gap-4">
        <div
          role="group"
          aria-label="Kategori"
          className="flex flex-wrap gap-2"
        >
          {daftarKategori.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === kategori}
              onClick={() => setKategori(k)}
              className={cn(
                "min-h-10 rounded-full border px-4 text-[13px] font-semibold transition-colors",
                k === kategori
                  ? "border-brand bg-brand text-white"
                  : "border-line-strong bg-white text-ink hover:border-brand",
              )}
            >
              {k}
            </button>
          ))}
        </div>

        <Muat
          data={tampil}
          memuat={memuat}
          galat={galat}
          cobaLagi={cobaLagi}
          kosong={
            kategori === "Semua" || tahun === null
              ? "Belum ada arsip."
              : `Belum ada arsip ${kategori} untuk tahun ${tahun}.`
          }
        >
          {(isi) => (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {isi.map((a) => (
                <article
                  key={a.konten.id}
                  className="relative flex animate-muncul items-center gap-3.5 overflow-hidden rounded-2xl border border-line bg-white p-3.5"
                >
                  <Placeholder
                    label={a.konten.foto ? a.konten.judul : "[Foto]"}
                    src={a.konten.foto?.src}
                    ikon={false}
                    className="h-18 w-22 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 wrap-anywhere">
                    <span className="inline-block rounded-full bg-idle-soft px-2.5 py-0.5 text-xs font-bold text-idle">
                      {a.kategori}
                    </span>
                    <h2 className="mt-1.5 font-bold text-brand-dark">
                      <button
                        type="button"
                        onClick={() => setBaca(a)}
                        className="text-left after:absolute after:inset-0 hover:text-brand"
                      >
                        {a.konten.judul}
                      </button>
                    </h2>
                    <div className="text-[13px] text-muted">{a.ket}</div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Muat>
      </div>

      {baca && (
        <DialogBaca
          konten={baca.konten}
          ket={`${baca.kategori} · ${baca.ket}`}
          onTutup={() => setBaca(null)}
        />
      )}
    </section>
  );
}
