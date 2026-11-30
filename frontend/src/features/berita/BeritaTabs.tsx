"use client";

import { useState } from "react";
import Muat from "@/components/Muat";
import Placeholder from "@/components/Placeholder";
import { Card } from "@/components/ui/Card";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { cn } from "@/lib/cn";
import { tanggalKotak, tanggalPanjang, tanggalWib } from "@/lib/format";
import { useKontenTerbit } from "@/services/konten";
import type { Konten } from "@/services/tipe";
import DialogBaca from "./DialogBaca";
import { LabelKategori } from "./LabelKategori";

const tabs = [
  { kunci: "berita", label: "Berita" },
  { kunci: "galeri", label: "Galeri" },
  { kunci: "agenda", label: "Agenda" },
  { kunci: "prestasi", label: "Prestasi" },
];

export default function BeritaTabs() {
  const [aktif, setAktif] = useState("berita");
  return (
    <>
      <Tabs
        id="berita-tab"
        label="Jenis konten"
        className="mt-4.5"
        tabs={tabs}
        aktif={aktif}
        onPilih={setAktif}
      />
      <TabPanel id="berita-tab" aktif={aktif} className="pt-6">
        {aktif === "berita" && <DaftarBerita />}
        {aktif === "galeri" && <DaftarGaleri />}
        {aktif === "agenda" && <DaftarAgenda />}
        {aktif === "prestasi" && <DaftarPrestasi />}
      </TabPanel>
    </>
  );
}

const PER_HALAMAN = 9;

const ketBerita = (b: Konten) =>
  `${tanggalPanjang(tanggalWib(b.terbitPada ?? b.diubah))} · oleh ${b.penulis}`;

function DaftarBerita() {
  const { data, ...keadaan } = useKontenTerbit("berita");
  const [pilihan, setPilihan] = useState(1);
  const [baca, setBaca] = useState<Konten | null>(null);
  const jumlah = Math.max(1, Math.ceil(data.length / PER_HALAMAN));
  // Halaman terakhir bisa hilang setelah berita dihapus.
  const halaman = Math.min(pilihan, jumlah);
  const tampil = data.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN);

  return (
    <>
      <Muat {...keadaan} data={tampil} kosong="Belum ada berita.">
        {(berita) => (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {berita.map((b) => (
              <article
                key={b.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
              >
                <Placeholder
                  label={b.foto ? b.judul : "[Foto sampul]"}
                  src={b.foto?.src}
                  className="h-[180px] w-full shrink-0"
                />
                <div className="flex flex-1 flex-col gap-2 px-5 pt-4.5 pb-2.5">
                  <LabelKategori>{b.tambahan}</LabelKategori>
                  <h2 className="text-lg leading-snug wrap-anywhere text-brand-dark">
                    {b.judul}
                  </h2>
                  <span className="text-[13px] text-muted">{ketBerita(b)}</span>
                  <button
                    type="button"
                    aria-label={`Baca selengkapnya: ${b.judul}`}
                    onClick={() => setBaca(b)}
                    className="mt-auto min-h-11 self-start text-[15px] font-semibold text-brand hover:text-brand-dark"
                  >
                    Baca selengkapnya
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Muat>
      <nav
        aria-label="Halaman berita"
        className="mt-8 flex flex-wrap justify-center gap-2"
      >
        {Array.from({ length: jumlah }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Halaman ${n}`}
            aria-current={n === halaman ? "page" : undefined}
            onClick={() => setPilihan(n)}
            className={cn(
              "min-h-11 min-w-11 rounded-lg border text-sm font-semibold",
              n === halaman
                ? "border-brand bg-brand text-white"
                : "border-line-strong bg-white text-ink hover:border-brand",
            )}
          >
            {n}
          </button>
        ))}
      </nav>
      {baca && (
        <DialogBaca
          konten={baca}
          ket={ketBerita(baca)}
          onTutup={() => setBaca(null)}
        />
      )}
    </>
  );
}

function DaftarGaleri() {
  const keadaan = useKontenTerbit("galeri");
  return (
    <Muat {...keadaan} kosong="Belum ada galeri.">
      {(galeri) => (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {galeri.map((g) => (
            <article
              key={g.id}
              className="overflow-hidden rounded-2xl border border-line bg-white"
            >
              <Placeholder
                label={g.foto ? g.judul : "[Foto galeri]"}
                src={g.foto?.src}
                className="aspect-[4/3] w-full"
              />
              <div className="px-5 py-4">
                <h2 className="text-[17px] leading-snug wrap-anywhere text-brand-dark">
                  {g.judul}
                </h2>
                <span className="text-[13px] text-muted">
                  {g.tambahan
                    ? tanggalPanjang(g.tambahan)
                    : "[Tanggal kegiatan]"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </Muat>
  );
}

function DaftarAgenda() {
  const keadaan = useKontenTerbit("agenda");
  return (
    <Muat {...keadaan} kosong="Belum ada agenda.">
      {(agenda) => (
        <ul className="flex flex-col gap-3">
          {agenda.map((a) => {
            const t = tanggalKotak(a.tambahan);
            return (
              <li key={a.id}>
                <Card className="flex items-center gap-4 p-4 md:gap-5 md:p-5">
                  <span className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-mint text-brand-dark">
                    <b className="text-lg leading-tight">
                      {t?.tanggal ?? "[Tgl]"}
                    </b>
                    <span className="text-xs text-muted">
                      {t ? `${t.bulan} ${t.tahun}` : "[Bulan]"}
                    </span>
                  </span>
                  <div className="min-w-0 wrap-anywhere">
                    <h2 className="text-[17px] leading-snug text-brand-dark">
                      {a.judul}
                    </h2>
                    <span className="text-sm whitespace-pre-line text-muted">
                      {a.isi}
                    </span>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </Muat>
  );
}

function DaftarPrestasi() {
  const keadaan = useKontenTerbit("prestasi");
  return (
    <Muat {...keadaan} kosong="Belum ada prestasi.">
      {(prestasi) => (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {prestasi.map((p) => (
            <article
              key={p.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
            >
              <Placeholder
                label={p.foto ? p.judul : "[Foto prestasi]"}
                src={p.foto?.src}
                className="h-[180px] w-full shrink-0"
              />
              <div className="flex flex-col gap-2 px-5 py-4.5 wrap-anywhere">
                {p.tambahan && (
                  <span className="self-start rounded-full bg-warn-soft px-2.5 py-1 text-xs font-bold text-warn">
                    {p.tambahan}
                  </span>
                )}
                <h2 className="text-lg leading-snug text-brand-dark">
                  {p.judul}
                </h2>
                <span className="text-[13px] whitespace-pre-line text-muted">
                  {p.isi}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </Muat>
  );
}
