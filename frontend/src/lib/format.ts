const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function pecah(iso: string) {
  const [th, bl, tg] = iso.split("-").map(Number);
  return th && bl && tg && BULAN[bl - 1] ? { th, bl, tg } : null;
}

/** "2026-10-01" menjadi "1 Oktober 2026" */
export function tanggalPanjang(iso: string) {
  const t = pecah(iso);
  return t ? `${t.tg} ${BULAN[t.bl - 1]} ${t.th}` : "-";
}

/** "2026-10-01" menjadi "01/10/2026" */
export function tanggalPendek(iso: string) {
  const [th, bl, tg] = iso.split("-");
  if (!th || !bl || !tg) return "-";
  return `${tg}/${bl}/${th}`;
}

/** "2026-11-07" menjadi "Sabtu, 7 November 2026" */
export function hariTanggal(iso: string) {
  const t = pecah(iso);
  if (!t) return "-";
  const hari = HARI[new Date(Date.UTC(t.th, t.bl - 1, t.tg)).getUTCDay()];
  return `${hari}, ${tanggalPanjang(iso)}`;
}

/** "2026-10-01" menjadi { tanggal: "1", bulan: "Okt", tahun: 2026 } */
export function tanggalKotak(iso: string) {
  const t = pecah(iso);
  if (!t) return null;
  return {
    tanggal: String(t.tg),
    bulan: BULAN[t.bl - 1].slice(0, 3),
    tahun: t.th,
  };
}

/** "2027-07-30" menjadi "Juli 2027" */
export function bulanTahun(iso: string) {
  const t = pecah(iso);
  return t ? `${BULAN[t.bl - 1]} ${t.th}` : "-";
}

/* Waktu disimpan sebagai ISO (UTC) dan ditampilkan dalam WIB (UTC+7). Dihitung
   manual supaya hasil di server dan di browser selalu sama. */
const WIB = 7 * 60 * 60 * 1000;
const geserWib = (waktu: string | number) =>
  new Date(new Date(waktu).getTime() + WIB);

/** Waktu ISO atau milidetik menjadi tanggal WIB "2026-11-24" */
export function tanggalWib(waktu: string | number) {
  const d = geserWib(waktu);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

/** Waktu ISO menjadi jam WIB "09:28" */
export function jamWib(waktu: string) {
  const d = geserWib(waktu);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(11, 16);
}

/** Waktu ISO menjadi "24/11/2026, 09.28" */
export const waktuPendek = (waktu: string) =>
  `${tanggalPendek(tanggalWib(waktu))}, ${jamWib(waktu).replace(":", ".")}`;

/** "2026-12-01" dan "08:00" (WIB) menjadi waktu ISO */
export const isoDariWib = (tanggal: string, jam = "00:00") =>
  new Date(`${tanggal}T${jam}:00+07:00`).toISOString();

/** "08:00" dan "10:00" menjadi "08.00–10.00" */
export const rentangJam = (mulai: string, selesai: string) =>
  `${mulai.replace(":", ".")}–${selesai.replace(":", ".")}`;

/** 12950000 menjadi "12.950.000" */
export function ribuan(nilai: number | string) {
  return String(nilai)
    .replace(/\D/g, "")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** 12950000 menjadi "Rp 12.950.000" */
export function rupiah(nilai: number) {
  return `Rp ${ribuan(nilai)}`;
}

/** "0812…", "+62 812…", dan "62812…" menjadi "62812…" */
export function normalWa(nomor: string) {
  const angka = nomor.replace(/\D/g, "");
  return angka.startsWith("0") ? `62${angka.slice(1)}` : angka;
}
