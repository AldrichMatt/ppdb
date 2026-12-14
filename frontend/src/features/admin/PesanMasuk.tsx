"use client";

import { useState } from "react";
import { AdminJudul, Panel } from "@/components/AdminUi";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Konfirmasi } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { useAksi } from "@/components/ui/useAksi";
import { cn } from "@/lib/cn";
import { catatLog, koleksiPesan } from "@/services/data";
import { useKoleksi } from "@/services/koleksi";
import type { StatusPesan } from "@/services/tipe";

const daftarFilter = [
  "Semua",
  "Belum dibaca",
  "Sudah dibaca",
  "Sudah ditindaklanjuti",
] as const;

export default function PesanMasuk() {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const { data: pesan, memuat } = useKoleksi(koleksiPesan);
  const [hapus, setHapus] = useState(false);
  const [filter, setFilter] =
    useState<(typeof daftarFilter)[number]>("Semua");
  const [idPilih, setIdPilih] = useState<string | null>(null);

  const tampil = pesan.filter((p) => filter === "Semua" || p.status === filter);
  const dipilih = tampil.find((p) => p.id === idPilih) ?? tampil[0];
  const belum = pesan.filter((p) => p.status === "Belum dibaca").length;

  function tandai(status: StatusPesan) {
    if (!dipilih) return;
    setIdPilih(dipilih.id);
    void jalankan(() => koleksiPesan.simpan({ ...dipilih, status }));
  }

  async function hapusPesan() {
    if (!dipilih) return;
    const berhasil = await jalankan(async () => {
      await koleksiPesan.hapus(dipilih.id);
      await catatLog("Hapus pesan", `Pesan dari ${dipilih.nama}`);
    });
    setHapus(false);
    if (berhasil) toast("Pesan dihapus.");
  }

  return (
    <>
      <AdminJudul atas={`${belum} belum dibaca`} judul="Pesan masuk" />

      <div
        role="group"
        aria-label="Filter pesan"
        className="flex flex-wrap gap-2"
      >
        {daftarFilter.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
            className={cn(
              "min-h-10 rounded-full border px-3.5 text-[13px] font-semibold transition-colors",
              f === filter
                ? "border-brand-dark bg-brand-dark text-white"
                : "border-line bg-white text-ink hover:border-brand",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div
        className={cn(
          "flex flex-wrap items-start gap-4.5",
          memuat && "invisible",
        )}
      >
        <section className="min-w-0 flex-[1_1_360px] rounded-2xl border border-line bg-white p-2">
          {tampil.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p === dipilih}
              onClick={() => setIdPilih(p.id)}
              className={cn(
                "flex w-full flex-col items-start gap-1.5 rounded-xl px-4 py-3.5 text-left text-sm transition-colors",
                p === dipilih ? "bg-mint" : "hover:bg-mist",
              )}
            >
              <span className="flex w-full justify-between gap-3">
                <span
                  className={cn(
                    "flex items-center gap-2",
                    p.status === "Belum dibaca" ? "font-bold" : "font-semibold",
                  )}
                >
                  {p.status === "Belum dibaca" && (
                    <span className="size-2 rounded-full bg-info" />
                  )}
                  {p.nama}
                </span>
                <span className="text-[13px] text-muted">{p.waktu}</span>
              </span>
              <span className="line-clamp-1 text-[13px] text-muted">{p.isi}</span>
              <StatusBadge label={p.status} />
            </button>
          ))}
          {tampil.length === 0 && !memuat && (
            <p className="px-3 py-8 text-center text-sm text-muted">
              Tidak ada pesan dengan status ini.
            </p>
          )}
        </section>

        {dipilih && (
          <Panel className="flex min-w-0 flex-[2_1_420px] flex-col gap-4 max-sm:basis-full">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] text-brand-dark">{dipilih.nama}</h2>
                <p className="text-[13px] text-muted">
                  Dikirim dari formulir kontak · {dipilih.waktu}
                </p>
              </div>
              <StatusBadge label={dipilih.status} />
            </div>
            <div className="text-sm">
              <div className="text-[13px] text-muted">Nomor WhatsApp</div>
              <div className="font-semibold text-brand-dark">{dipilih.wa}</div>
            </div>
            <div className="text-sm">
              <div className="text-[13px] text-muted">Pesan</div>
              <p className="leading-relaxed whitespace-pre-line">
                {dipilih.isi}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 border-t border-line-soft pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={sibuk || dipilih.status !== "Belum dibaca"}
                onClick={() => tandai("Sudah dibaca")}
              >
                Tandai sudah dibaca
              </Button>
              <Button
                size="sm"
                disabled={sibuk || dipilih.status === "Sudah ditindaklanjuti"}
                onClick={() => tandai("Sudah ditindaklanjuti")}
              >
                Tandai sudah ditindaklanjuti
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={sibuk}
                onClick={() => setHapus(true)}
              >
                Hapus
              </Button>
            </div>
          </Panel>
        )}
      </div>

      {hapus && dipilih && (
        <Konfirmasi
          judul="Hapus pesan ini?"
          ya="Hapus permanen"
          sibuk={sibuk}
          onYa={hapusPesan}
          onBatal={() => setHapus(false)}
        >
          Pesan dari {dipilih.nama} akan dihapus permanen.
        </Konfirmasi>
      )}
    </>
  );
}
