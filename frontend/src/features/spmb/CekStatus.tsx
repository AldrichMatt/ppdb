"use client";

import { useState, type FormEvent } from "react";
import StatusBadge from "@/components/StatusBadge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import type { StatusPendaftar } from "@/data/pendaftar";
import { cn } from "@/lib/cn";
import { hariTanggal, normalWa, rentangJam } from "@/lib/format";
import { tautanGrupWa } from "@/lib/tautan";
import {
  jumlahTerisi,
  pilihSesi,
  usePendaftar,
  usePengaturanSpmb,
  type PendaftarLengkap,
} from "@/services/spmb";
import { pesanGalat, type Sesi } from "@/services/tipe";
import GalatSpmb from "./GalatSpmb";

// Isi awal meniru mockup supaya hasil langsung terlihat. Saat disambung ke
// backend, kosongkan CONTOH dan ganti cari() dengan pemanggilan API.
const CONTOH = { wa: "081200000003", lahir: "2020-03-11" };

const jadwalSesi = (s: Sesi) =>
  `${hariTanggal(s.tanggal)} pukul ${rentangJam(s.mulai, s.selesai)}`;

const tahapan = ["Terdaftar", "Formulir Lunas", "Terjadwal Tes", "Hasil"];

// Nomor tahap yang sedang berjalan (mulai dari 0).
const posisi: Record<StatusPendaftar, number> = {
  Terdaftar: 0,
  "Formulir Lunas": 1,
  "Terjadwal Tes": 2,
  Diterima: 3,
  "Tidak Diterima": 3,
  Batal: 0,
};

function keterangan(p: PendaftarLengkap) {
  switch (p.status) {
    case "Terdaftar":
      return "Data sudah kami terima. Pemilihan sesi tes terbuka setelah pembayaran formulir di sekolah (12–16 Oktober 2026) dicatat humas.";
    case "Formulir Lunas":
      return "Pembayaran formulir sudah dicatat humas. Silakan pilih satu sesi psikotes dan wawancara di bawah ini. Sesi yang penuh tidak dapat dipilih.";
    case "Terjadwal Tes":
      return `Sesi tes sudah tercatat${p.sesi ? `: ${p.sesi.nama}, ${jadwalSesi(p.sesi)}` : ""}. Bawa akta kelahiran, kartu keluarga, dan pas foto saat tes.`;
    case "Diterima":
      return "Alhamdulillah, ananda dinyatakan diterima. Silakan daftar ulang di sekolah pada 14–16 Desember 2026.";
    case "Tidak Diterima":
      return "Mohon maaf, ananda belum dapat kami terima pada periode ini. Terima kasih atas kepercayaan Ayah dan Bunda.";
    case "Batal":
      return "Pendaftaran ini sudah dibatalkan. Hubungi Humas SPMB bila ada kekeliruan.";
  }
}

export default function CekStatus() {
  const pendaftar = usePendaftar();
  const { memuat: awalMemuat, galat: galatMuat } = usePengaturanSpmb();
  const [wa, setWa] = useState(CONTOH.wa);
  const [lahir, setLahir] = useState(CONTOH.lahir);
  const [galat, setGalat] = useState<{ wa?: string; lahir?: string }>({});
  const [memuat, setMemuat] = useState(false);
  // Yang disimpan hanya nomornya, supaya hasil ikut berubah saat sesi dipilih.
  const [hasil, setHasil] = useState<string | "kosong" | null>(() =>
    cari(CONTOH.wa, CONTOH.lahir),
  );
  const ditemukan = pendaftar.find((p) => p.no === hasil);

  function cari(nomor: string, tanggal: string) {
    const p = pendaftar.find(
      (x) => x.wa === normalWa(nomor) && x.tanggalLahir === tanggal,
    );
    return p?.no ?? null;
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    const salah: typeof galat = {};
    if (!/^62\d{8,13}$/.test(normalWa(wa)))
      salah.wa = "Isi nomor WhatsApp yang diawali 08 atau 62.";
    if (!lahir) salah.lahir = "Isi tanggal lahir calon siswa.";
    setGalat(salah);
    if (salah.wa || salah.lahir) return;

    setMemuat(true);
    setHasil(null);
    setTimeout(() => {
      setHasil(cari(wa, lahir) ?? "kosong");
      setMemuat(false);
    }, 600);
  }

  return (
    <>
      <form
        noValidate
        onSubmit={kirim}
        className="flex flex-wrap items-start gap-3.5 rounded-[18px] border border-line bg-white p-7"
      >
        <Field
          id="status-wa"
          label="Nomor WhatsApp orang tua"
          galat={galat.wa}
          className="flex-[1_1_220px]"
        >
          <Input
            id="status-wa"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
            value={wa}
            onChange={(e) => setWa(e.target.value)}
            galat={!!galat.wa}
          />
        </Field>
        <Field
          id="status-lahir"
          label="Tanggal lahir siswa"
          galat={galat.lahir}
          className="flex-[1_1_220px]"
        >
          <Input
            id="status-lahir"
            type="date"
            value={lahir}
            onChange={(e) => setLahir(e.target.value)}
            galat={!!galat.lahir}
          />
        </Field>
        <Button
          type="submit"
          aria-busy={memuat}
          disabled={memuat}
          className="w-full sm:mt-6.5 sm:w-auto sm:flex-none"
        >
          {memuat ? "Mencari…" : "Cek status"}
        </Button>
        <div className="basis-full text-xs text-muted">
          Data diambil dari Spreadsheet SPMB sekolah. Pengecekan dibatasi 10
          kali per menit.
        </div>
      </form>

      <div aria-live="polite">
        {galatMuat && <GalatSpmb />}
        {(memuat || awalMemuat) && !galatMuat && <Kerangka />}
        {hasil === "kosong" && !awalMemuat && <TidakDitemukan />}
        {ditemukan && !awalMemuat && (
          <HasilStatus
            key={ditemukan.no}
            pendaftar={ditemukan}
            semua={pendaftar}
          />
        )}
      </div>
    </>
  );
}

function Kerangka() {
  return (
    <div
      role="status"
      className="flex animate-pulse flex-col gap-5 rounded-[18px] border border-line bg-white p-7"
    >
      <span className="sr-only">Mencari data…</span>
      <div className="h-4 w-44 rounded bg-line-soft" />
      <div className="h-6 w-64 max-w-full rounded bg-line-soft" />
      <div className="h-16 rounded-xl bg-line-soft" />
    </div>
  );
}

function TidakDitemukan() {
  return (
    <section className="animate-muncul rounded-[18px] border border-line bg-white p-7">
      <h2 className="text-lg text-brand-dark">Data tidak ditemukan</h2>
      <p className="mt-1.5 leading-relaxed text-muted">
        Periksa lagi nomor WhatsApp dan tanggal lahir yang diisi di formulir.
        Bila masih belum muncul, hubungi Humas SPMB melalui WhatsApp.
      </p>
    </section>
  );
}

function HasilStatus({
  pendaftar: p,
  semua,
}: {
  pendaftar: PendaftarLengkap;
  semua: PendaftarLengkap[];
}) {
  const { pengaturan } = usePengaturanSpmb();
  const [pilihan, setPilihan] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState("");
  const batal = p.status === "Batal";
  const proses = !batal && posisi[p.status] < 3;
  const grupWa = tautanGrupWa(pengaturan.grupWa);
  const sisaKursi = (s: Sesi) => s.kapasitas - jumlahTerisi(semua, s.id);
  const dipilihSesi = pengaturan.sesi.find(
    (s) => s.id === pilihan && sisaKursi(s) > 0,
  );

  async function simpan() {
    if (!dipilihSesi || menyimpan) return;
    setMenyimpan(true);
    setGalat("");
    try {
      await pilihSesi(p.no, dipilihSesi);
    } catch (e) {
      setGalat(pesanGalat(e));
    }
    setMenyimpan(false);
  }

  return (
    <section className="flex animate-muncul flex-col gap-5.5 rounded-[18px] border border-line bg-white p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[13px] text-muted">No. pendaftaran {p.no}</div>
          <h2 className="text-[22px] font-bold text-brand-dark">{p.nama}</h2>
        </div>
        <StatusBadge label={p.status} besar />
      </div>

      {!batal && <LangkahStatus status={p.status} />}

      <div className="rounded-xl bg-[#F7F9F7] px-4.5 py-4 text-[15px] leading-relaxed">
        {keterangan(p)}
      </div>

      {p.status === "Formulir Lunas" && (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg text-brand-dark">
            Pilih sesi psikotes & wawancara
          </h3>
          <div
            role="radiogroup"
            aria-label="Sesi tes"
            className="flex flex-wrap gap-3"
          >
            {pengaturan.sesi.map((s) => {
              const sisa = sisaKursi(s);
              const dipilih = dipilihSesi?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={dipilih}
                  disabled={sisa <= 0}
                  onClick={() => setPilihan(s.id)}
                  className={cn(
                    "flex flex-[1_1_260px] flex-col items-start gap-1.5 rounded-2xl border-[1.5px] p-4.5 text-left text-[15px] transition-colors disabled:cursor-not-allowed disabled:bg-mist disabled:opacity-60",
                    dipilih
                      ? "border-brand bg-mint ring-2 ring-brand/20"
                      : "border-line-strong bg-white enabled:hover:border-brand",
                  )}
                >
                  <span className="flex w-full items-center justify-between text-base font-bold">
                    {s.nama}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full border-[1.5px]",
                        dipilih ? "border-brand" : "border-line-strong",
                      )}
                    >
                      {dipilih && (
                        <span className="size-2.5 rounded-full bg-brand" />
                      )}
                    </span>
                  </span>
                  <span>
                    {hariTanggal(s.tanggal)} ·{" "}
                    <span className="whitespace-nowrap">
                      {rentangJam(s.mulai, s.selesai)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-[13px] font-bold",
                      sisa > 0 ? "text-ok" : "text-danger",
                    )}
                  >
                    {sisa > 0 ? `Sisa ${sisa} kursi` : "Penuh"}
                  </span>
                </button>
              );
            })}
          </div>
          {pengaturan.sesi.length === 0 && (
            <p className="text-[15px] text-muted">
              Sesi tes belum dibuat sekolah. Silakan cek lagi nanti.
            </p>
          )}
          {galat && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {galat}
            </p>
          )}
          <div>
            <Button disabled={!dipilihSesi || menyimpan} onClick={simpan}>
              {menyimpan ? "Menyimpan…" : "Simpan pilihan sesi"}
            </Button>
          </div>
          <div className="text-xs text-muted">
            Pilihan sesi langsung tercatat di Spreadsheet SPMB.
          </div>
        </div>
      )}

      {proses && (pengaturan.sosialisasi || grupWa) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
          {pengaturan.sosialisasi && (
            <div className="min-w-0 flex-[1_1_260px] text-[15px] wrap-anywhere">
              <h3 className="font-bold text-brand-dark">Sosialisasi orang tua</h3>
              <p className="whitespace-pre-line text-muted">
                {pengaturan.sosialisasi}
              </p>
            </div>
          )}
          {grupWa && (
            <ButtonLink href={grupWa} variant="outline" luar>
              Gabung grup WhatsApp SPMB
            </ButtonLink>
          )}
        </div>
      )}
    </section>
  );
}

function LangkahStatus({ status }: { status: StatusPendaftar }) {
  const kini = posisi[status];
  return (
    <ol
      aria-label="Tahapan status"
      className="flex gap-1.5"
    >
      {tahapan.map((t, i) => {
        const selesai = i < kini || status === "Diterima";
        const aktif = i === kini && !selesai;
        return (
          <li
            key={t}
            aria-current={i === kini ? "step" : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center text-xs font-semibold sm:text-[13px]"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-4 right-[calc(50%+24px)] left-[calc(-50%+24px)] h-0.5 rounded-full",
                  i <= kini ? "bg-brand" : "bg-line",
                )}
              />
            )}
            <span
              className={cn(
                "flex size-[34px] items-center justify-center rounded-full text-sm font-bold",
                selesai
                  ? "bg-brand text-white"
                  : aktif
                    ? status === "Tidak Diterima"
                      ? "bg-danger text-white"
                      : "bg-gold text-brand-dark"
                    : "bg-line text-muted",
              )}
            >
              {selesai ? "✓" : i + 1}
            </span>
            <span
              className={selesai || aktif ? "text-brand-dark" : "text-muted"}
            >
              {t}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
