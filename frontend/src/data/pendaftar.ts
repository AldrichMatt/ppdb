import type { NamaStatus } from "@/components/StatusBadge";
import { tanggalPendek } from "@/lib/format";

// Data contoh. Data asli nanti dibaca dari Spreadsheet lewat backend.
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

export type Pendaftar = {
  no: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD
  asalTk: string;
  ayah: string;
  ibu: string;
  wa: string;
  sesiId: string | null;
  status: StatusPendaftar;
  waktuDaftar: string;
};

// Detail lengkap di mockup hanya untuk 0010; sisanya diisi penanda contoh.
function contoh(urut: number, nama: string, tanggalLahir: string, sesiId: string | null, status: StatusPendaftar): Pendaftar {
  const no = String(urut).padStart(4, "0");
  return {
    no: `PPDB-2027-${no}`,
    nama,
    tempatLahir: "Bandung",
    tanggalLahir,
    asalTk: "[Asal TK/RA]",
    ayah: "[Nama ayah]",
    ibu: "[Nama ibu]",
    wa: `62812000000${String(urut).padStart(2, "0")}`,
    sesiId,
    status,
    waktuDaftar: "[Waktu daftar]",
  };
}

export const pendaftar: Pendaftar[] = [
  {
    ...contoh(10, "Syifa Aulia Rahma", "2020-04-24", null, "Terdaftar"),
    asalTk: "TK Al-Ikhlas",
    ayah: "Fajar Nugraha",
    ibu: "Mega Puspita",
    waktuDaftar: "04/11/2026 13:53",
  },
  contoh(9, "Rafi Alvaro Hakim", "2021-01-12", null, "Batal"),
  contoh(8, "Khalisa Maryam", "2020-08-15", "siang", "Tidak Diterima"),
  contoh(7, "Fathir Abdillah", "2020-02-18", "pagi", "Diterima"),
  contoh(6, "Nayla Putri Salsabila", "2020-11-09", "siang", "Terjadwal Tes"),
  contoh(5, "Hafidz Alfarizi", "2020-01-21", "pagi", "Terjadwal Tes"),
  contoh(4, "Zahra Khairunnisa", "2020-05-06", "pagi", "Terjadwal Tes"),
  contoh(3, "Muhammad Rizky Pratama", "2020-03-11", null, "Formulir Lunas"),
  contoh(2, "Aisyah Nur Azizah", "2020-07-14", null, "Diterima"),
  contoh(1, "Ahmad Fauzan Ramadhan", "2020-10-05", null, "Diterima"),
];

export const jumlahStatus = (
  daftar: { status: StatusPendaftar }[],
  status: StatusPendaftar,
) => daftar.filter((p) => p.status === status).length;

export const ttl = (p: Pendaftar) =>
  `${p.tempatLahir}, ${tanggalPendek(p.tanggalLahir)}`;
