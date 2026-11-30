"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { AdminJudul, Bar, Panel } from "@/components/AdminUi";
import { ButtonLink } from "@/components/ui/Button";
import { jumlahStatus, pendaftar, urutanStatus } from "@/data/admin";
import { arsip, berita } from "@/data/konten";
import { sesiTes } from "@/data/spmb";
import { cn } from "@/lib/cn";
import { tanggalPanjang } from "@/lib/format";
import { usePeriodeSpmb, useSpmbDibuka } from "@/lib/pengaturan-spmb";
import GrafikKunjungan from "./GrafikKunjungan";
import { BukaSpreadsheet, TombolSinkron } from "./TombolSpreadsheet";
import { useSpreadsheet } from "./useSpreadsheet";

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
  // Tanggal hanya dihitung di browser supaya tidak ikut tersimpan di HTML statis.
  const tanggal = useSyncExternalStore(tanpaLangganan, hariIni, () => null);

  return (
    <>
      <AdminJudul
        atas={
          <>
            {tanggal && `${tanggal} · `}Masuk sebagai <b>Admin utama</b>
          </>
        }
        judul="Selamat datang, Admin Utama"
      >
        <ButtonLink href="/admin/konten">+ Tulis berita</ButtonLink>
        {dibuka && <BukaSpreadsheet variant="outline" />}
      </AdminJudul>
      {dibuka ? <RingkasanBuka /> : <RingkasanTutup />}
      <GrafikKunjungan />
    </>
  );
}

/* ---------- SPMB ditutup ---------- */
function RingkasanTutup() {
  const p = usePeriodeSpmb();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-idle-soft px-2.5 py-0.5 text-xs font-bold text-idle">
            SPMB ditutup
          </span>
          <span>
            Periode {p.tahunAjaran}: {tanggalPanjang(p.buka)} –{" "}
            {tanggalPanjang(p.tutup)}. Cek rincian biaya, sesi tes, dan link
            grup WA sebelum dibuka.
          </span>
        </div>
        <Link
          href="/admin/ppdb/pengaturan"
          className="text-sm font-semibold underline-offset-4 hover:underline"
        >
          Siapkan pengaturan →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Angka
          judul="Berita terbit"
          nilai={berita.length}
          ket={`${berita.length} bulan ini`}
        />
        <Angka
          judul="Draft belum terbit"
          nilai={0}
          ket="Lanjutkan →"
          href="/admin/konten"
        />
        <Angka
          judul="Konten di arsip"
          nilai={arsip.length}
          ket="galeri, prestasi, berita"
        />
        <Angka judul="Kunjungan bulan ini" nilai={275} ket="halaman publik" />
      </div>
    </>
  );
}

/* ---------- SPMB dibuka ---------- */
function RingkasanBuka() {
  const p = usePeriodeSpmb();
  const { memuat, waktu, sinkronkan } = useSpreadsheet();
  const diterima = jumlahStatus("Diterima");
  const terbanyak = Math.max(...urutanStatus.map((s) => jumlahStatus(s.nama)));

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
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="text-[13px] text-muted">
            {memuat
              ? "Memuat data Spreadsheet…"
              : `Data Spreadsheet disinkronkan ${waktu}`}
          </span>
          <TombolSinkron size="sm" memuat={memuat} onClick={sinkronkan} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Angka
          memuat={memuat}
          judul="Total pendaftar"
          nilai={pendaftar.length}
          ket="+0 hari ini"
        />
        <Angka
          memuat={memuat}
          judul="Kuota diterima"
          nilai={
            <>
              {diterima}{" "}
              <span className="text-lg text-muted">/ {p.kuota}</span>
            </>
          }
          ket={
            <>
              <span className="mt-1 mb-1.5 block">
                <Bar persen={Math.min(100, (diterima / p.kuota) * 100)} />
              </span>
              sisa {Math.max(0, p.kuota - diterima)} kursi
            </>
          }
        />
        <Angka
          memuat={memuat}
          judul="Flag usia kurang"
          nilai={pendaftar.filter((x) => x.usiaKurang).length}
          ket="Tinjau pendaftar →"
          href="/admin/ppdb/pendaftar"
          peringatan
        />
        <Angka
          memuat={memuat}
          judul="Menunggu bayar formulir"
          nilai={jumlahStatus("Terdaftar")}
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
            const n = jumlahStatus(s.nama);
            return (
              <div
                key={s.nama}
                title={`${s.nama}: ${n} pendaftar`}
                className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-sm md:grid-cols-[130px_1fr_40px]"
              >
                <span>{s.nama}</span>
                <Bar
                  persen={memuat ? 0 : (n / terbanyak) * 100}
                  warna={s.warna}
                />
                <span className="text-right font-bold text-brand-dark tabular-nums">
                  {memuat ? "–" : n}
                </span>
              </div>
            );
          })}
        </Panel>

        <Panel className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5">
          <h2 className="text-base text-brand-dark">
            Isi sesi psikotes & wawancara
          </h2>
          {sesiTes.map((s) => (
            <div key={s.nama} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span className="font-semibold">{s.nama}</span>
                <span className="font-bold text-brand-dark tabular-nums">
                  {memuat ? "–" : s.terisi} / {s.kapasitas}
                </span>
              </div>
              <Bar persen={memuat ? 0 : (s.terisi / s.kapasitas) * 100} />
            </div>
          ))}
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
