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

/** "2026-10-01" menjadi "1 Oktober 2026" */
export function tanggalPanjang(iso: string) {
  const [th, bl, tg] = iso.split("-").map(Number);
  if (!th || !bl || !tg) return "-";
  return `${tg} ${BULAN[bl - 1]} ${th}`;
}

/** "2026-10-01" menjadi "01/10/2026" */
export function tanggalPendek(iso: string) {
  const [th, bl, tg] = iso.split("-");
  if (!th || !bl || !tg) return "-";
  return `${tg}/${bl}/${th}`;
}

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
