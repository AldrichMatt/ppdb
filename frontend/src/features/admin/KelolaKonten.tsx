"use client";

import { useState } from "react";
import { AdminJudul } from "@/components/AdminUi";
import Muat from "@/components/Muat";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { gayaInput } from "@/components/ui/Field";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { jenisKonten, namaJenis, type JenisKonten } from "@/data/jenis-konten";
import { cn } from "@/lib/cn";
import { tanggalPendek, tanggalWib, waktuPendek } from "@/lib/format";
import { koleksiKonten, statusTersedia } from "@/services/data";
import { useKoleksi } from "@/services/koleksi";
import { terjadwal, urutkan } from "@/services/konten";
import type { JenisDaftar, JenisId, StatusKonten } from "@/services/tipe";
import { useSekarang } from "@/services/waktu";
import FormKonten from "./FormKonten";
import FormProfil from "./FormProfil";

const BARU = "baru";

export default function KelolaKonten() {
  const [kunci, setKunci] = useState<JenisId>(jenisKonten[0].kunci);
  // null: otomatis baris pertama, BARU: menambah, selain itu: id yang diedit
  const [pilih, setPilih] = useState<string | null>(null);
  // Berubah setiap kali form harus dikosongkan atau dimuat ulang.
  const [versi, setVersi] = useState(0);
  const jenis = jenisKonten.find((j) => j.kunci === kunci) ?? jenisKonten[0];

  function buka(id: string | null) {
    setPilih(id);
    setVersi((v) => v + 1);
  }

  function pilihJenis(k: string) {
    setKunci(k as JenisId);
    buka(null);
  }

  return (
    <>
      <AdminJudul atas="Konten website" judul="Kelola konten">
        {!jenis.khusus && (
          <Button onClick={() => buka(BARU)}>
            + Tambah {namaJenis(jenis)}
          </Button>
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
        {jenis.khusus ? (
          <FormProfil />
        ) : (
          <DaftarKonten
            key={kunci}
            jenis={jenis}
            pilih={pilih}
            versi={versi}
            buka={buka}
          />
        )}
      </TabPanel>
    </>
  );
}

/** Daftar satu jenis konten beserta formulirnya. */
function DaftarKonten({
  jenis,
  pilih,
  versi,
  buka,
}: {
  jenis: JenisKonten;
  pilih: string | null;
  versi: number;
  buka: (id: string | null) => void;
}) {
  const kunci = jenis.kunci as JenisDaftar;
  const [kata, setKata] = useState("");
  const [status, setStatus] = useState<StatusKonten | "Semua">("Semua");
  const { data, memuat, galat } = useKoleksi(koleksiKonten[kunci]);
  const sekarang = useSekarang();
  const nama = namaJenis(jenis);

  const daftar = urutkan(kunci, data);
  const cari = kata.trim().toLowerCase();
  const tampil = daftar.filter(
    (k) =>
      (status === "Semua" || k.status === status) &&
      `${k.judul} ${k.tambahan} ${k.isi}`.toLowerCase().includes(cari),
  );
  const dipilih =
    pilih === BARU ? null : (daftar.find((k) => k.id === pilih) ?? daftar[0]);
  const urutanBaru = Math.max(0, ...data.map((k) => k.urutan)) + 1;

  return (
    <>
      <section className="min-w-0 flex-[1_1_380px] rounded-2xl border border-line bg-white px-2 pt-2 pb-3 max-sm:basis-full">
        <div className="flex flex-wrap gap-2 p-2">
          <input
            type="search"
            aria-label={`Cari ${nama}`}
            placeholder={`Cari ${nama}…`}
            value={kata}
            onChange={(e) => setKata(e.target.value)}
            className={cn(
              gayaInput,
              "min-w-0 flex-[1_1_160px] border-line-strong",
            )}
          />
          {statusTersedia(kunci).length > 1 && (
            <select
              aria-label="Filter status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as StatusKonten | "Semua")
              }
              className={cn(gayaInput, "flex-[0_1_150px] border-line-strong")}
            >
              <option value="Semua">Semua status</option>
              {statusTersedia(kunci).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </div>
        <div className="grid grid-cols-[1fr_84px_84px] gap-2.5 border-b border-line px-3 py-2.5 text-xs font-semibold text-muted">
          <span>Judul ({tampil.length})</span>
          <span>Status</span>
          <span>Diubah</span>
        </div>
        <Muat
          data={tampil}
          memuat={memuat}
          galat={galat}
          cobaLagi={koleksiKonten[kunci].cobaLagi}
          kosong={
            daftar.length > 0
              ? "Tidak ada konten yang cocok dengan pencarian."
              : `Belum ada ${nama}. Isi formulir untuk menambahkan yang pertama.`
          }
          className="max-h-[70vh] overflow-y-auto max-lg:max-h-[420px]"
        >
          {(isi) =>
            isi.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={k === dipilih}
                onClick={() => buka(k.id)}
                className={cn(
                  "grid min-h-[54px] w-full grid-cols-[1fr_84px_84px] items-center gap-2.5 border-b border-line-soft px-3 py-2.5 text-left text-sm transition-colors focus-visible:-outline-offset-2",
                  k === dipilih ? "bg-mint" : "hover:bg-mist",
                )}
              >
                <span className="min-w-0 wrap-anywhere">
                  <span className="block font-semibold">{k.judul}</span>
                  {k.tambahan && (
                    <span className="block text-[13px] text-muted">
                      {jenis.tambahan?.tipe === "tanggal"
                        ? tanggalPendek(k.tambahan)
                        : k.tambahan}
                    </span>
                  )}
                  {terjadwal(k, sekarang) && k.terbitPada && (
                    <span className="block text-[13px] font-semibold text-plan">
                      Terjadwal {waktuPendek(k.terbitPada)}
                    </span>
                  )}
                </span>
                <span>
                  <StatusBadge label={k.status} />
                </span>
                <span className="text-[13px] text-muted">
                  {tanggalPendek(tanggalWib(k.diubah))}
                </span>
              </button>
            ))
          }
        </Muat>
      </section>

      {!memuat && !galat && (
        <FormKonten
          key={`${kunci}-${versi}-${dipilih?.id}`}
          jenis={jenis}
          baris={dipilih ?? null}
          urutanBaru={urutanBaru}
          sekarang={sekarang}
          onSimpan={buka}
          onHapus={() => buka(null)}
        />
      )}
    </>
  );
}
