"use client";

import { useState } from "react";
import { AdminJudul } from "@/components/AdminUi";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { jenisKonten, type BarisKonten } from "@/data/admin";
import { cn } from "@/lib/cn";
import FormKonten from "./FormKonten";

const awal = Object.fromEntries(jenisKonten.map((j) => [j.kunci, j.baris]));

export default function KelolaKonten() {
  const toast = useToast();
  const [kunci, setKunci] = useState(jenisKonten[0].kunci);
  // Perubahan hanya bertahan selama halaman terbuka (belum ada backend).
  const [data, setData] = useState<Record<string, BarisKonten[]>>(awal);
  const [idPilih, setIdPilih] = useState<string | null>(
    jenisKonten[0].baris[0]?.id ?? null,
  );
  // Berubah setiap kali form harus dikosongkan atau dimuat ulang.
  const [versi, setVersi] = useState(0);

  const jenis = jenisKonten.find((j) => j.kunci === kunci) ?? jenisKonten[0];
  const daftar = data[kunci];
  const dipilih = daftar.find((b) => b.id === idPilih) ?? null;
  const nama = jenis.kunci === "faq" ? "FAQ" : jenis.label.toLowerCase();

  function pilihJenis(k: string) {
    setKunci(k);
    setIdPilih(data[k][0]?.id ?? null);
    setVersi((v) => v + 1);
  }

  function pilih(id: string | null) {
    setIdPilih(id);
    setVersi((v) => v + 1);
  }

  function simpan(baris: BarisKonten, pesan: string) {
    const ada = daftar.some((b) => b.id === baris.id);
    setData({
      ...data,
      [kunci]: ada
        ? daftar.map((b) => (b.id === baris.id ? baris : b))
        : [baris, ...daftar],
    });
    pilih(baris.id);
    toast(`${pesan} Contoh tampilan, belum tersimpan ke server.`);
  }

  return (
    <>
      <AdminJudul atas="Konten website" judul="Kelola konten">
        {!jenis.tetap && (
          <Button onClick={() => pilih(null)}>+ Tambah {nama}</Button>
        )}
      </AdminJudul>

      <Tabs
        id="konten"
        label="Jenis konten"
        variant="pilKecil"
        tabs={jenisKonten.map((j) => ({ kunci: j.kunci, label: j.label }))}
        aktif={kunci}
        onPilih={pilihJenis}
      />

      <TabPanel
        id="konten"
        aktif={kunci}
        className="flex flex-wrap items-start gap-4.5"
      >
        <section className="min-w-0 flex-[1_1_380px] rounded-2xl border border-line bg-white px-2 pt-2 pb-3 max-sm:basis-full">
          <div className="grid grid-cols-[1fr_84px_84px] gap-2.5 border-b border-line px-3 py-2.5 text-xs font-semibold text-muted">
            <span>Judul</span>
            <span>Status</span>
            <span>Diubah</span>
          </div>
          {daftar.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={b.id === idPilih}
              onClick={() => pilih(b.id)}
              className={cn(
                "grid min-h-[54px] w-full grid-cols-[1fr_84px_84px] items-center gap-2.5 border-b border-line-soft px-3 py-2.5 text-left text-sm transition-colors",
                b.id === idPilih ? "bg-mint" : "hover:bg-mist",
              )}
            >
              <span className="min-w-0">
                <span className="block font-semibold">{b.judul}</span>
                {b.tambahan && (
                  <span className="block text-[13px] text-muted">
                    {b.tambahan}
                  </span>
                )}
              </span>
              <span>
                <StatusBadge label={b.status} />
              </span>
              <span className="text-[13px] text-muted">{b.diubah}</span>
            </button>
          ))}
          {daftar.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted">
              Belum ada {nama}. Isi formulir untuk menambahkan yang pertama.
            </p>
          )}
        </section>

        <FormKonten
          key={`${kunci}-${versi}`}
          jenis={jenis}
          nama={nama}
          baris={dipilih}
          onSimpan={simpan}
        />
      </TabPanel>
    </>
  );
}
