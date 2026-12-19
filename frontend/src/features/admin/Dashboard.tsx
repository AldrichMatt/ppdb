"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { AdminJudul, Bar, Panel } from "@/components/AdminUi";
import { ButtonLink } from "@/components/ui/Button";
import GalatSpmb from "@/features/spmb/GalatSpmb";
import { cn } from "@/lib/cn";
import { tanggalPanjang, tanggalWib, waktuPendek } from "@/lib/format";
import { jenisDaftar, koleksiKonten, muatanKunjungan, muatanRingkasan } from "@/services/data";
import { useKoleksi, useMuatan } from "@/services/koleksi";
import { useKontenTerbit } from "@/services/konten";
import { urutanStatus } from "@/services/peta-ppdb";
import { useSesi } from "@/services/sesi";
import {
  terisiSesi,
  usePengaturanSpmb,
  useRingkasan,
  useSpmbDibuka,
} from "@/services/spmb";
import type { Konten } from "@/services/tipe";
import { useSekarang } from "@/services/waktu";
import BelumTersedia from "./BelumTersedia";
import GrafikKunjungan from "./GrafikKunjungan";
import { BukaSpreadsheet, TombolSinkron } from "./TombolSpreadsheet";

const tanpaLangganan = () => () => {};
const hariIni = () =>
  new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

export default function Dashboard() {
  const dibuka = useSpmbDibuka();
  const { siap } = usePengaturanSpmb();
  const { pengguna } = useSesi();
  // Tanggal hanya dihitung di browser supaya tidak ikut tersimpan di HTML statis.
  const tanggal = useSyncExternalStore(tanpaLangganan, hariIni, () => null);

  return (
    <>
      <AdminJudul
        atas={
          <>
            {tanggal && `${tanggal} · `}Panel admin website sekolah
          </>
        }
        judul={`Selamat datang${pengguna ? `, ${pengguna.nama}` : ""}`}
      >
        <ButtonLink href="/admin/konten">+ Tulis berita</ButtonLink>
        {dibuka && <BukaSpreadsheet variant="outline" />}
      </AdminJudul>
      <GalatSpmb admin />
      {siap && (dibuka ? <RingkasanBuka /> : <RingkasanTutup />)}
      <GrafikKunjungan />
    </>
  );
}

/* ---------- SPMB ditutup ---------- */
/** Isi semua jenis konten sekaligus; jumlah jenis tetap, jadi urutan hook aman. */
function useSemuaKonten() {
  const hasil: Konten[] = [];
  let memuat = false;
  for (const kunci of jenisDaftar) {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- jenisDaftar konstan
    const k = useKoleksi(koleksiKonten[kunci]);
    hasil.push(...k.data);
    memuat ||= k.memuat;
  }
  return { semua: hasil, memuat };
}

function RingkasanTutup() {
  const { pengaturan: p, ada } = usePengaturanSpmb();
  const { semua, memuat } = useSemuaKonten();
  const { data: berita } = useKontenTerbit("berita");
  const kunjungan = useMuatan(muatanKunjungan);
  const sekarang = useSekarang();
  const bulanIni = sekarang === null ? "" : tanggalWib(sekarang).slice(0, 7);
  const jumlah = (status: Konten["status"]) =>
    semua.filter((k) => k.status === status).length;
  const kunjunganBulanIni = kunjungan.data?.at(-1)?.jumlah;

  return (
    <>
      {ada && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-idle-soft px-2.5 py-0.5 text-xs font-bold text-idle">
              SPMB ditutup
            </span>
            <span>
              Periode {p.tahunAjaran || "baru"}
              {p.buka && p.tutup
                ? `: ${tanggalPanjang(p.buka)} – ${tanggalPanjang(p.tutup)}`
                : ""}
              . Cek rincian biaya, sesi tes, dan link grup WA sebelum dibuka.
            </span>
          </div>
          <Link
            href="/admin/ppdb/pengaturan"
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            Siapkan pengaturan →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Angka
          memuat={memuat}
          judul="Berita terbit"
          nilai={berita.length}
          ket={`${
            berita.filter((b) =>
              tanggalWib(b.terbitPada ?? b.diubah).startsWith(bulanIni),
            ).length
          } bulan ini`}
        />
        <Angka
          memuat={memuat}
          judul="Draft belum terbit"
          nilai={jumlah("Draft")}
          ket="Lanjutkan →"
          href="/admin/konten"
        />
        <Angka
          memuat={memuat}
          judul="Konten di arsip"
          nilai={jumlah("Arsip")}
          ket="semua jenis konten"
        />
        <Angka
          memuat={kunjungan.memuat && !kunjungan.data}
          judul="Kunjungan bulan ini"
          nilai={kunjunganBulanIni ?? "–"}
          ket={kunjungan.galat ? "belum dapat dimuat" : "halaman publik"}
        />
      </div>
    </>
  );
}

/* ---------- SPMB dibuka ---------- */
function RingkasanBuka() {
  const { pengaturan: p } = usePengaturanSpmb();
  const r = useRingkasan();
  const data = r.data;
  const memuat = r.memuat && !data;
  const kosong = !data;
  const diterima = data?.diterima ?? 0;
  const per = (nama: (typeof urutanStatus)[number]["nama"]) =>
    data?.perStatus[nama] ?? 0;
  const terbanyak = Math.max(1, ...urutanStatus.map((s) => per(s.nama)));
  const angka = (n: number | undefined) => (kosong ? "–" : (n ?? 0));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint-line bg-mint p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-white">
            SPMB dibuka
          </span>
          <b className="text-brand-dark">Tahun ajaran {p.tahunAjaran}</b>
          <span className="text-sm text-muted">
            {tanggalPanjang(p.buka)} – {tanggalPanjang(p.tutup)}
          </span>
        </div>
        {!r.belumAda && (
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="text-[13px] text-muted">
              {r.memuat
                ? "Memuat data Spreadsheet…"
                : data?.diperbarui
                  ? `Data Spreadsheet per ${waktuPendek(data.diperbarui)}`
                  : ""}
            </span>
            <TombolSinkron
              size="sm"
              memuat={r.memuat}
              onClick={() => muatanRingkasan.muatUlang(true)}
            />
          </div>
        )}
      </div>

      {r.galat && (
        <BelumTersedia
          belumAda={r.belumAda}
          judul="Ringkasan pendaftar"
          pesan={r.galat}
          cobaLagi={() => muatanRingkasan.muatUlang(false)}
        />
      )}

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Angka
          memuat={memuat}
          judul="Total pendaftar"
          nilai={angka(data?.total)}
          ket={kosong ? "belum tersedia" : `+${data.hariIni} hari ini`}
        />
        <Angka
          memuat={memuat}
          judul="Kuota diterima"
          nilai={
            <>
              {angka(diterima)}{" "}
              <span className="text-lg text-muted">/ {p.kuota}</span>
            </>
          }
          ket={
            <>
              <span className="mt-1 mb-1.5 block">
                <Bar persen={Math.min(100, (diterima / Math.max(1, p.kuota)) * 100)} />
              </span>
              sisa {Math.max(0, p.kuota - diterima)} kursi
            </>
          }
        />
        <Angka
          memuat={memuat}
          judul="Flag usia kurang"
          nilai={angka(data?.flagUsia)}
          ket="Tinjau pendaftar →"
          href="/admin/ppdb/pendaftar"
          peringatan
        />
        <Angka
          memuat={memuat}
          judul="Menunggu bayar formulir"
          nilai={angka(data?.perStatus.Terdaftar)}
          ket="status Terdaftar"
        />
      </div>

      <div className="flex flex-wrap items-stretch gap-4.5">
        <Panel className="flex min-w-0 flex-[999_1_460px] flex-col gap-3.5 max-sm:basis-full">
          <div className="flex items-center justify-between">
            <h2 className="text-base text-brand-dark">Pendaftar per status</h2>
            <Link
              href="/admin/ppdb/pendaftar"
              className="text-[13px] font-semibold underline-offset-4 hover:underline"
            >
              Lihat data →
            </Link>
          </div>
          {urutanStatus.map((s) => {
            const n = per(s.nama);
            return (
              <div
                key={s.nama}
                title={kosong ? undefined : `${s.nama}: ${n} pendaftar`}
                className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-sm md:grid-cols-[130px_1fr_40px]"
              >
                <span>{s.nama}</span>
                <Bar persen={kosong ? 0 : (n / terbanyak) * 100} warna={s.warna} />
                <span className="text-right font-bold text-brand-dark tabular-nums">
                  {kosong ? "–" : n}
                </span>
              </div>
            );
          })}
        </Panel>

        <Panel className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5">
          <h2 className="text-base text-brand-dark">
            Isi sesi psikotes & wawancara
          </h2>
          {p.sesi.length === 0 && (
            <p className="text-sm text-muted">Belum ada sesi tes.</p>
          )}
          {p.sesi.map((s) => {
            const terisi = terisiSesi(data, s.kode);
            return (
              <div key={s.id} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{s.nama}</span>
                  <span className="font-bold text-brand-dark tabular-nums">
                    {terisi ?? "–"} / {s.kapasitas}
                  </span>
                </div>
                <Bar persen={((terisi ?? 0) / Math.max(1, s.kapasitas)) * 100} />
              </div>
            );
          })}
          <Link
            href="/admin/ppdb/pengaturan"
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            Atur kapasitas sesi →
          </Link>
        </Panel>
      </div>
    </>
  );
}

/* ---------- Kartu angka ---------- */
function Angka({
  judul,
  nilai,
  ket,
  href,
  peringatan = false,
  memuat = false,
}: {
  judul: string;
  nilai: ReactNode;
  ket: ReactNode;
  href?: string;
  peringatan?: boolean;
  memuat?: boolean;
}) {
  const isi = memuat ? (
    <div className="animate-pulse" aria-hidden="true">
      <div className="text-[13px] font-semibold text-muted">{judul}</div>
      <div className="mt-3.5 h-8 w-16 rounded-lg bg-line-soft" />
      <div className="mt-3 h-3.5 w-28 rounded bg-line-soft" />
    </div>
  ) : (
    <>
      <div
        className={cn(
          "text-[13px] font-semibold",
          peringatan ? "text-warn" : "text-muted",
        )}
      >
        {judul}
      </div>
      <div
        className={cn(
          "mt-1.5 font-serif text-[32px] leading-[1.5] font-bold",
          peringatan ? "text-warn" : "text-brand-dark",
        )}
      >
        {nilai}
      </div>
      <div
        className={cn(
          "text-[13px]",
          href ? "font-semibold" : "text-muted",
          href && (peringatan ? "text-warn" : "text-brand"),
        )}
      >
        {ket}
      </div>
    </>
  );
  const gaya = cn(
    "rounded-2xl border p-4 sm:p-5",
    peringatan ? "border-[#EAC9A0] bg-[#FFFBF4]" : "border-line bg-white",
  );

  return href ? (
    <Link href={href} className={cn(gaya, "no-underline kartu-hover")}>
      {isi}
    </Link>
  ) : (
    <div className={gaya}>{isi}</div>
  );
}
