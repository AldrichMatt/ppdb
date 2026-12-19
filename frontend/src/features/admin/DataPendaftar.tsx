"use client";

import { useState } from "react";
import { AdminJudul, Bar, Th } from "@/components/AdminUi";
import StatusBadge from "@/components/StatusBadge";
import { gayaInput } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { normalWa, tanggalPanjang, waktuPendek } from "@/lib/format";
import { muatanPendaftar, muatanRingkasan } from "@/services/data";
import {
  urutanStatus,
  type Pendaftar,
  type StatusPendaftar,
} from "@/services/peta-ppdb";
import {
  terisiSesi,
  usePendaftar,
  usePengaturanSpmb,
  useRingkasan,
} from "@/services/spmb";
import type { Sesi } from "@/services/tipe";
import BelumTersedia from "./BelumTersedia";
import { BukaSpreadsheet, TombolSinkron } from "./TombolSpreadsheet";

function cocok(p: Pendaftar, kata: string) {
  if (!kata) return true;
  const k = kata.toLowerCase();
  const wa = normalWa(kata);
  return (
    p.nama.toLowerCase().includes(k) ||
    p.no.toLowerCase().includes(k) ||
    (wa.length >= 3 && p.wa.includes(wa))
  );
}

/** Nama sesi dari kode di Spreadsheet. */
const namaSesi = (sesi: Sesi[], kode: string) =>
  kode ? (sesi.find((s) => s.kode === kode || s.id === kode)?.nama ?? kode) : "-";

export default function DataPendaftar() {
  const { pengaturan } = usePengaturanSpmb();
  const { tahunAjaran, kuota } = pengaturan;
  const muatan = usePendaftar();
  const ringkasan = useRingkasan();
  const pendaftar = muatan.data ?? [];
  const memuat = muatan.memuat && !muatan.data;
  const sinkronkan = () => {
    muatanPendaftar.muatUlang(true);
    muatanRingkasan.muatUlang(false);
  };
  const jumlahStatus = (s: StatusPendaftar) =>
    pendaftar.filter((p) => p.status === s).length;
  const [status, setStatus] = useState<StatusPendaftar | "Semua">("Semua");
  const [kata, setKata] = useState("");
  const [usiaKurang, setUsiaKurang] = useState(false);
  const [noPilih, setNoPilih] = useState<string | null>(null);

  const tampil = pendaftar.filter(
    (p) =>
      (status === "Semua" || p.status === status) &&
      (!usiaKurang || p.usiaKurang) &&
      cocok(p, kata.trim()),
  );
  const dipilih = tampil.find((p) => p.no === noPilih) ?? tampil[0];
  const diterima = jumlahStatus("Diterima");

  return (
    <>
      <AdminJudul
        atas={tahunAjaran ? `SPMB ${tahunAjaran}` : "SPMB"}
        judul="Data pendaftar"
      >
        {!muatan.belumAda && (
          <TombolSinkron memuat={muatan.memuat} onClick={sinkronkan} />
        )}
        <BukaSpreadsheet />
      </AdminJudul>

      {muatan.galat && (
        <BelumTersedia
          judul="Data pendaftar"
          pesan={muatan.galat}
          belumAda={muatan.belumAda}
          cobaLagi={() => muatanPendaftar.muatUlang(false)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-mint-line bg-mint px-5 py-3.5">
        <div className="text-sm">
          <b className="text-brand-dark">
            Sumber data: Google Form → Google Spreadsheet.
          </b>{" "}
          <span className="text-muted">
            {muatan.memuat
              ? "Memuat data…"
              : muatan.waktu
                ? `Terakhir dimuat ${waktuPendek(new Date(muatan.waktu).toISOString())}.`
                : ""}
          </span>
        </div>
        <div className="text-[13px] text-muted">
          Ubah status, pembayaran, dan hasil di Spreadsheet (kolom berwarna
          kuning).
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4">
        <div className="flex-[1_1_260px]">
          <div className="mb-2 flex justify-between text-sm">
            <b className="text-brand-dark">Kuota diterima</b>
            <span className="font-bold text-brand tabular-nums">
              {diterima} / {kuota} · sisa {Math.max(0, kuota - diterima)}
            </span>
          </div>
          <Bar
            persen={
              memuat ? 0 : Math.min(100, (diterima / Math.max(1, kuota)) * 100)
            }
            tinggi="h-2.5"
          />
        </div>
        <div className="text-[13px] text-muted">
          {pengaturan.sesi
            .map(
              (s) =>
                `${s.nama} ${terisiSesi(ringkasan.data, s.kode) ?? "–"}/${s.kapasitas}`,
            )
            .join(" · ")}
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter status"
        className="flex flex-wrap gap-2"
      >
        {(["Semua", ...urutanStatus.map((s) => s.nama)] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === status}
            onClick={() => setStatus(s)}
            className={cn(
              "min-h-10 rounded-full border px-3.5 text-[13px] font-semibold transition-colors",
              s === status
                ? "border-brand-dark bg-brand-dark text-white"
                : "border-line bg-white text-ink hover:border-brand",
            )}
          >
            {s} (
            {s === "Semua" ? pendaftar.length : jumlahStatus(s)})
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label htmlFor="pendaftar-cari" className="sr-only">
          Cari nama atau nomor
        </label>
        <input
          id="pendaftar-cari"
          type="search"
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          placeholder="Cari nama, nomor pendaftaran, atau nomor WA"
          className={cn(
            gayaInput,
            "max-w-[420px] flex-[1_1_280px] border-line-strong",
          )}
        />
        <label className="flex min-h-10 items-center gap-2.5 px-1.5 text-sm">
          <input
            type="checkbox"
            checked={usiaKurang}
            onChange={(e) => setUsiaKurang(e.target.checked)}
            className="size-4.5 accent-brand"
          />
          Hanya flag usia kurang
        </label>
      </div>

      <div className="flex flex-wrap items-start gap-4.5">
        <section className="min-w-0 flex-[999_1_560px] rounded-2xl border border-line bg-white px-2 pt-2 pb-3 max-lg:basis-full">
          <div className="relative overflow-x-auto">
            <table
              className="w-full min-w-[640px] border-collapse text-sm"
              aria-busy={memuat}
            >
              <thead>
                <tr>
                  <Th>No. daftar*</Th>
                  <Th>Nama calon siswa</Th>
                  <Th>Usia*</Th>
                  <Th>Sesi</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {memuat
                  ? [0, 1, 2, 3, 4].map((i) => (
                      <tr key={i} className="border-b border-line-soft">
                        <td colSpan={5} className="px-3 py-4">
                          <div className="h-5 animate-pulse rounded bg-line-soft" />
                        </td>
                      </tr>
                    ))
                  : tampil.map((p) => (
                      <tr
                        key={p.no}
                        onClick={() => setNoPilih(p.no)}
                        className={cn(
                          "cursor-pointer border-b border-line-soft transition-colors",
                          p === dipilih ? "bg-mint" : "hover:bg-mist",
                        )}
                      >
                        <td className="px-3 py-3.5">
                          <button
                            type="button"
                            aria-pressed={p === dipilih}
                            className="text-left font-semibold whitespace-nowrap"
                          >
                            {p.no}
                          </button>
                        </td>
                        <td className="px-3 py-3.5">
                          {p.nama}
                          {p.usiaKurang && (
                            <span className="ml-2 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-bold text-warn">
                              usia kurang
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          {p.usia}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap text-muted">
                          {namaSesi(pengaturan.sesi, p.sesi)}
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusBadge label={p.status} />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
          {!memuat && tampil.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted">
              {muatan.galat
                ? "Data pendaftar belum dapat ditampilkan."
                : pendaftar.length
                  ? "Tidak ada pendaftar yang cocok dengan filter ini."
                  : "Belum ada pendaftar."}
            </p>
          )}
          <div className="px-3 pt-2.5 text-xs text-muted">
            *Nomor pendaftaran dan usia
            {pengaturan.acuanUsia &&
              ` (per tanggal acuan ${tanggalPanjang(pengaturan.acuanUsia)})`}{" "}
            dibuat otomatis oleh Apps Script di Spreadsheet.
          </div>
        </section>

        {!memuat && dipilih && (
          <Rincian
            p={dipilih}
            kuota={kuota}
            sesi={namaSesi(pengaturan.sesi, dipilih.sesi)}
          />
        )}
      </div>
    </>
  );
}

function Rincian({
  p,
  kuota,
  sesi,
}: {
  p: Pendaftar;
  kuota: number;
  sesi: string;
}) {
  const isi = [
    ["TTL", p.ttl || "-"],
    ["Usia acuan", p.usia || "-"],
    ["Asal TK/RA", p.asalTk || "-"],
    ["Ayah / Ibu", p.orangTua || "-"],
    ["WhatsApp", p.wa || "-"],
    ["Sesi tes", sesi],
    ["Waktu daftar", p.waktuDaftar || "-"],
  ];

  return (
    <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4 rounded-2xl border border-line bg-white p-5 xl:sticky xl:top-7">
      <div className="flex items-start justify-between gap-2.5">
        <div>
          <div className="text-[13px] text-muted">{p.no}</div>
          <h2 className="text-[19px] leading-snug font-bold text-brand-dark">
            {p.nama}
          </h2>
        </div>
        <StatusBadge label={p.status} />
      </div>
      <dl className="grid grid-cols-[110px_1fr] gap-x-2.5 gap-y-1.5 text-sm">
        {isi.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="font-semibold text-brand-dark">{v}</dd>
          </div>
        ))}
      </dl>
      <BukaSpreadsheet href={p.barisUrl}>
        {p.barisUrl ? "Buka baris ini di Spreadsheet ↗" : "Buka Spreadsheet ↗"}
      </BukaSpreadsheet>
      <div className="flex flex-col gap-2.5 border-t border-line-soft pt-3.5 text-[13px] leading-normal">
        <h3 className="text-sm font-bold text-brand-dark">
          Yang diisi humas di Spreadsheet
        </h3>
        <Langkah no={1}>
          Kolom <b>Tanggal bayar formulir</b> → status otomatis jadi Formulir
          Lunas.
        </Langkah>
        <Langkah no={2}>
          Kolom <b>Akta / KK / Pas foto</b> (centang) saat tes.
        </Langkah>
        <Langkah no={3}>
          Kolom <b>Hasil</b>: Diterima / Tidak Diterima / Batal. Apps Script
          menolak &quot;Diterima&quot; bila kuota {kuota} sudah penuh.
        </Langkah>
      </div>
      <div className="text-xs leading-normal text-muted">
        Kolom sesi diisi otomatis saat orang tua memilih sesi di halaman cek
        status.
      </div>
    </aside>
  );
}

function Langkah({
  no,
  children,
}: {
  no: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-ok-soft text-xs font-bold text-ok">
        {no}
      </span>
      <span>{children}</span>
    </div>
  );
}
