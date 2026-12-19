import type { NamaStatus } from "@/components/StatusBadge";
import { normalWa } from "@/lib/format";
import { panggilApi, type Isian } from "./sumber-api";
import { GalatData } from "./tipe";

// Data pendaftar ada di Google Spreadsheet, bukan di database website. Backend
// meneruskan permintaan ke Apps Script (docs/Desain Basis Data, bagian 8).
// ENDPOINT DI BAWAH BELUM ADA DI BACKEND: ini usulan alamat untuk tim backend,
// dengan isi respons sesuai kontrak Apps Script di dokumen tersebut.
export const JALUR_PPDB = {
  cek: "/ppdb/status/cek/", // POST, umum
  sesi: "/ppdb/status/sesi/", // POST, umum
  ringkasan: "/ppdb/ringkasan/", // GET, admin
  pendaftar: "/ppdb/pendaftar/", // GET, admin
};

export type StatusPendaftar = Extract<
  NamaStatus,
  | "Terdaftar"
  | "Formulir Lunas"
  | "Terjadwal Tes"
  | "Diterima"
  | "Tidak Diterima"
  | "Batal"
>;

export const urutanStatus: { nama: StatusPendaftar; warna: string }[] = [
  { nama: "Terdaftar", warna: "#7AA0D4" },
  { nama: "Formulir Lunas", warna: "#E2A93B" },
  { nama: "Terjadwal Tes", warna: "#9A79C2" },
  { nama: "Diterima", warna: "#1F6F5C" },
  { nama: "Tidak Diterima", warna: "#C0574F" },
  { nama: "Batal", warna: "#9AA59F" },
];

const teks = (v: unknown) => (v == null ? "" : String(v));
const statusDari = (v: unknown): StatusPendaftar =>
  urutanStatus.find((s) => s.nama.toLowerCase() === teks(v).toLowerCase())
    ?.nama ?? "Terdaftar";

/* ---------- Cek status dan pilih sesi (halaman publik) ---------- */
export type PilihanSesi = {
  kode: string;
  nama: string;
  waktu: string; // teks siap tampil, mis. "Sabtu, 14/11 · 08.00–10.00"
  terisi: number;
  kapasitas: number;
};

export type HasilCek = {
  nomor: string;
  nama: string; // nama panggilan; data pribadi lain tidak dikirim server
  status: StatusPendaftar;
  sesi: PilihanSesi | null;
  pilihan: PilihanSesi[];
  bolehGanti: boolean;
};

function dariCek(d: Isian): HasilCek {
  const pilihan = (Array.isArray(d.pilihan_sesi) ? d.pilihan_sesi : []).map(
    (s: Isian): PilihanSesi => ({
      kode: teks(s.id ?? s.kode),
      nama: teks(s.nama),
      waktu: teks(s.waktu),
      terisi: Number(s.terisi) || 0,
      kapasitas: Number(s.kapasitas) || 0,
    }),
  );
  const sesi = teks(d.sesi);
  return {
    nomor: teks(d.no_pendaftaran),
    nama: teks(d.nama_panggilan),
    status: statusDari(d.status),
    sesi: sesi
      ? (pilihan.find((p) => p.kode === sesi || p.nama === sesi) ?? {
          kode: sesi,
          nama: sesi,
          waktu: "",
          terisi: 0,
          kapasitas: 0,
        })
      : null,
    pilihan,
    bolehGanti: d.boleh_ganti_sesi === true,
  };
}

/** null bila nomor WA dan tanggal lahir tidak cocok dengan pendaftar mana pun. */
export async function cekStatus(wa: string, lahir: string) {
  try {
    const d = await panggilApi<Isian>(
      JALUR_PPDB.cek,
      "POST",
      { whatsapp: normalWa(wa), tanggal_lahir: lahir },
      { tanpaToken: true },
    );
    return d.found === false ? null : dariCek(d);
  } catch (e) {
    if (e instanceof GalatData && e.kode === 404 && !e.belumAda) return null;
    if (e instanceof GalatData && e.belumAda)
      throw new GalatData(
        "Layanan cek status belum tersedia. Silakan hubungi Humas SPMB melalui WhatsApp.",
        e.kode,
        true,
      );
    throw e;
  }
}

export async function simpanPilihanSesi(wa: string, lahir: string, kode: string) {
  const d = await panggilApi<Isian>(
    JALUR_PPDB.sesi,
    "POST",
    { whatsapp: normalWa(wa), tanggal_lahir: lahir, sesi_id: kode },
    { tanpaToken: true },
  );
  return dariCek(d);
}

/* ---------- Ringkasan dashboard dan data pendaftar (admin) ---------- */
export type Ringkasan = {
  total: number;
  hariIni: number;
  perStatus: Record<StatusPendaftar, number>;
  flagUsia: number;
  diterima: number;
  sesi: { kode: string; nama: string; terisi: number; kapasitas: number }[];
  diperbarui: string | null; // ISO
};

export async function ambilRingkasan(segarkan: boolean): Promise<Ringkasan> {
  const d = await panggilApi<Isian>(
    JALUR_PPDB.ringkasan + (segarkan ? "?segarkan=1" : ""),
  );
  const per = (d.per_status ?? {}) as Isian;
  return {
    total: Number(d.total) || 0,
    hariIni: Number(d.hari_ini) || 0,
    perStatus: Object.fromEntries(
      urutanStatus.map(({ nama }) => [nama, Number(per[nama]) || 0]),
    ) as Record<StatusPendaftar, number>,
    flagUsia: Number(d.flag_usia) || 0,
    diterima: Number(d.diterima ?? per.Diterima) || 0,
    sesi: (Array.isArray(d.sesi) ? d.sesi : []).map((s: Isian) => ({
      kode: teks(s.id ?? s.kode),
      nama: teks(s.nama),
      terisi: Number(s.terisi) || 0,
      kapasitas: Number(s.kapasitas) || 0,
    })),
    diperbarui: d.diperbarui ? teks(d.diperbarui) : null,
  };
}

export type Pendaftar = {
  no: string;
  nama: string;
  usia: string; // mis. "6 th 9 bln"
  usiaKurang: boolean;
  sesi: string; // kode sesi
  status: StatusPendaftar;
  wa: string;
  ttl: string;
  asalTk: string;
  orangTua: string;
  waktuDaftar: string;
  barisUrl: string; // tautan ke baris di Spreadsheet
};

export async function ambilPendaftar(segarkan: boolean): Promise<Pendaftar[]> {
  const d = await panggilApi<Isian | Isian[]>(
    JALUR_PPDB.pendaftar + (segarkan ? "?segarkan=1" : ""),
  );
  const daftar = Array.isArray(d)
    ? d
    : ((d.pendaftar ?? d.results ?? []) as Isian[]);
  return daftar.map((p) => ({
    no: teks(p.no),
    nama: teks(p.nama),
    usia: teks(p.usia),
    usiaKurang: p.flag_usia === true,
    sesi: teks(p.sesi),
    status: statusDari(p.status),
    wa: teks(p.whatsapp),
    ttl: teks(p.ttl),
    asalTk: teks(p.asal_tk),
    orangTua: teks(p.orang_tua),
    waktuDaftar: teks(p.waktu_daftar),
    barisUrl: teks(p.baris_url),
  }));
}
