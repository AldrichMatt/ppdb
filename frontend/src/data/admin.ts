import { tanggalPendek } from "@/lib/format";
import type { NamaStatus } from "@/components/StatusBadge";
import { fasilitas, guru, misi, programSekolah, sejarah, visi } from "./profil";
import { sambutan } from "./beranda";
import { berita } from "./konten";
import { faq } from "./faq";

// Seluruh isi file ini adalah data contoh untuk tampilan admin.

/* ---------- Dashboard ---------- */
export const kunjungan = [
  { bulan: "Jun", jumlah: 0 },
  { bulan: "Jul", jumlah: 0 },
  { bulan: "Agt", jumlah: 0 },
  { bulan: "Sep", jumlah: 0 },
  { bulan: "Okt", jumlah: 0 },
  { bulan: "Nov", jumlah: 275 },
];

/* ---------- Data pendaftar ---------- */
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
  usia: string;
  usiaKurang: boolean;
  asalTk: string;
  ayah: string;
  ibu: string;
  wa: string;
  sesi: string | null;
  status: StatusPendaftar;
  waktuDaftar: string;
};

// Detail lengkap di mockup hanya untuk 0010; sisanya diisi penanda contoh.
function contoh(
  urut: number,
  nama: string,
  tanggalLahir: string,
  usia: string,
  sesi: string | null,
  status: StatusPendaftar,
): Pendaftar {
  const no = String(urut).padStart(4, "0");
  return {
    no: `PPDB-2027-${no}`,
    nama,
    tempatLahir: "Bandung",
    tanggalLahir,
    usia,
    usiaKurang: false,
    asalTk: "[Asal TK/RA]",
    ayah: "[Nama ayah]",
    ibu: "[Nama ibu]",
    wa: `62812000000${String(urut).padStart(2, "0")}`,
    sesi,
    status,
    waktuDaftar: "[Waktu daftar]",
  };
}

export const pendaftar: Pendaftar[] = [
  {
    ...contoh(
      10,
      "Syifa Aulia Rahma",
      "2020-04-24",
      "7 th 3 bln",
      null,
      "Terdaftar",
    ),
    asalTk: "TK Al-Ikhlas",
    ayah: "Fajar Nugraha",
    ibu: "Mega Puspita",
    waktuDaftar: "04/11/2026 13:53",
  },
  contoh(9, "Rafi Alvaro Hakim", "2021-01-12", "6 th 6 bln", null, "Batal"),
  contoh(
    8,
    "Khalisa Maryam",
    "2020-08-15",
    "6 th 11 bln",
    "Sesi siang",
    "Tidak Diterima",
  ),
  contoh(
    7,
    "Fathir Abdillah",
    "2020-02-18",
    "7 th 5 bln",
    "Sesi pagi",
    "Diterima",
  ),
  contoh(
    6,
    "Nayla Putri Salsabila",
    "2020-11-09",
    "6 th 8 bln",
    "Sesi siang",
    "Terjadwal Tes",
  ),
  contoh(
    5,
    "Hafidz Alfarizi",
    "2020-01-21",
    "7 th 6 bln",
    "Sesi pagi",
    "Terjadwal Tes",
  ),
  contoh(
    4,
    "Zahra Khairunnisa",
    "2020-05-06",
    "7 th 2 bln",
    "Sesi pagi",
    "Terjadwal Tes",
  ),
  contoh(
    3,
    "Muhammad Rizky Pratama",
    "2020-03-11",
    "7 th 4 bln",
    null,
    "Formulir Lunas",
  ),
  contoh(
    2,
    "Aisyah Nur Azizah",
    "2020-07-14",
    "7 th 0 bln",
    null,
    "Diterima",
  ),
  contoh(
    1,
    "Ahmad Fauzan Ramadhan",
    "2020-10-05",
    "6 th 9 bln",
    null,
    "Diterima",
  ),
];

export const jumlahStatus = (status: StatusPendaftar) =>
  pendaftar.filter((p) => p.status === status).length;

export const ttl = (p: Pendaftar) =>
  `${p.tempatLahir}, ${tanggalPendek(p.tanggalLahir)}`;

/* ---------- Kelola konten ---------- */
export type StatusKonten = Extract<NamaStatus, "Draft" | "Terbit" | "Arsip">;

export type BarisKonten = {
  id: string;
  judul: string;
  status: StatusKonten;
  diubah: string;
  isi?: string;
  tambahan?: string;
};

export type JenisKonten = {
  kunci: string;
  label: string;
  labelJudul: string;
  isi?: { label: string; baris: number };
  tambahan?:
    | { label: string; tipe: "teks" | "tanggal" }
    | { label: string; tipe: "pilihan"; opsi: string[] };
  foto?: { label: string; rasio: number; placeholder: string };
  urutan?: boolean;
  tetap?: boolean; // isinya tetap: tidak bisa ditambah atau diarsipkan
  baris: BarisKonten[];
};

const TGL = "16/11/2026";
const baris = (
  id: string,
  judul: string,
  isi?: string,
  tambahan?: string,
): BarisKonten => ({
  id,
  judul,
  status: "Terbit",
  diubah: TGL,
  isi,
  tambahan,
});

// Urutan tab mengikuti urutan menu website: Banner dulu.
export const jenisKonten: JenisKonten[] = [
  {
    kunci: "banner",
    label: "Banner",
    labelJudul: "Judul banner (hanya untuk admin)",
    foto: {
      label: "Gambar banner beranda",
      rasio: 16 / 9,
      placeholder: "[Foto kegiatan siswa]",
    },
    urutan: true,
    baris: [baris("b1", "Tumbuh Berakhlak, Cerdas, dan Cinta Al-Qur'an")],
  },
  {
    kunci: "profil",
    label: "Profil",
    labelJudul: "Bagian profil",
    isi: { label: "Isi", baris: 8 },
    foto: {
      label: "Foto pendamping (opsional)",
      rasio: 4 / 5,
      placeholder: "[Foto]",
    },
    tetap: true,
    baris: [
      baris("p1", "Sambutan kepala sekolah", sambutan.isi),
      baris("p2", "Sejarah singkat", sejarah),
      baris("p3", "Visi", visi),
      baris("p4", "Misi", misi.join("\n")),
    ],
  },
  {
    kunci: "guru",
    label: "Guru",
    labelJudul: "Nama dan gelar",
    tambahan: { label: "Jabatan", tipe: "teks" },
    foto: { label: "Foto guru", rasio: 4 / 5, placeholder: "[Foto guru]" },
    urutan: true,
    baris: guru
      .slice(0, 8)
      .map((g, i) => baris(`g${i + 1}`, g.nama, undefined, g.jabatan)),
  },
  {
    kunci: "program",
    label: "Program",
    labelJudul: "Nama program",
    tambahan: {
      label: "Kelompok",
      tipe: "pilihan",
      opsi: ["Program sekolah", "Ekstrakurikuler"],
    },
    isi: { label: "Deskripsi singkat", baris: 4 },
    foto: { label: "Foto program", rasio: 4 / 3, placeholder: "[Foto program]" },
    urutan: true,
    baris: programSekolah.map((p, i) =>
      baris(`pr${i + 1}`, p.nama, p.deskripsi, "Program sekolah"),
    ),
  },
  {
    kunci: "fasilitas",
    label: "Fasilitas",
    labelJudul: "Nama fasilitas",
    foto: {
      label: "Foto fasilitas",
      rasio: 4 / 3,
      placeholder: "[Foto fasilitas]",
    },
    urutan: true,
    baris: fasilitas.map((f, i) => baris(`f${i + 1}`, `[${f}]`)),
  },
  {
    kunci: "berita",
    label: "Berita",
    labelJudul: "Judul berita",
    tambahan: {
      label: "Kategori",
      tipe: "pilihan",
      opsi: ["Pengumuman", "Kegiatan", "Prestasi"],
    },
    isi: { label: "Isi berita", baris: 8 },
    foto: { label: "Foto sampul", rasio: 16 / 9, placeholder: "[Foto sampul]" },
    baris: [
      ...berita.map((b) =>
        baris(`be${b.id}`, b.judul, "[Isi berita]", b.kategori),
      ),
      {
        id: "be0",
        judul: "[Berita lama 2025]",
        status: "Arsip",
        diubah: "04/09/2026",
        isi: "[Isi berita]",
        tambahan: "Kegiatan",
      },
    ],
  },
  {
    kunci: "galeri",
    label: "Galeri",
    labelJudul: "Judul galeri",
    tambahan: { label: "Tanggal kegiatan", tipe: "tanggal" },
    foto: { label: "Foto sampul", rasio: 4 / 3, placeholder: "[Foto galeri]" },
    baris: [],
  },
  {
    kunci: "agenda",
    label: "Agenda",
    labelJudul: "Nama agenda",
    tambahan: { label: "Tanggal agenda", tipe: "tanggal" },
    isi: { label: "Lokasi dan keterangan", baris: 3 },
    baris: [],
  },
  {
    kunci: "prestasi",
    label: "Prestasi",
    labelJudul: "Judul prestasi",
    tambahan: { label: "Tingkat lomba", tipe: "teks" },
    isi: { label: "Keterangan", baris: 4 },
    foto: {
      label: "Foto prestasi",
      rasio: 4 / 3,
      placeholder: "[Foto prestasi]",
    },
    baris: [],
  },
  {
    kunci: "faq",
    label: "FAQ",
    labelJudul: "Pertanyaan",
    isi: { label: "Jawaban (satu poin per baris)", baris: 8 },
    urutan: true,
    baris: faq.map((f, i) =>
      baris(`q${i + 1}`, f.tanya, f.teks ?? f.poin?.join("\n")),
    ),
  },
];

/* ---------- Akun & log ---------- */
export type Akun = {
  nama: string;
  username: string;
  terakhirLogin: string;
  utama?: boolean;
  aktif: boolean;
};

export const akunAdmin: Akun[] = [
  {
    nama: "Admin Utama",
    username: "admin",
    terakhirLogin: "24/11/2026, 09.28",
    utama: true,
    aktif: true,
  },
  {
    nama: "[Nama Humas PPDB]",
    username: "humas.ppdb",
    terakhirLogin: "belum pernah",
    aktif: true,
  },
  {
    nama: "Operator Uji",
    username: "operator.uji",
    terakhirLogin: "belum pernah",
    aktif: true,
  },
];

export const logAktivitas = [
  {
    waktu: "24/11/2026, 09.28",
    admin: "Admin Utama",
    aksi: "Login",
    rincian: "Berhasil masuk ke panel admin",
  },
  {
    waktu: "16/11/2026, 14.05",
    admin: "Admin Utama",
    aksi: "Ubah konten",
    rincian: "Banner “Tumbuh Berakhlak, Cerdas, dan Cinta Al-Qur'an”",
  },
  {
    waktu: "04/11/2026, 10.12",
    admin: "Admin Utama",
    aksi: "Ubah pengaturan",
    rincian: "Kapasitas sesi pagi dan siang menjadi 20",
  },
  {
    waktu: "29/10/2026, 08.40",
    admin: "Admin Utama",
    aksi: "Terbitkan konten",
    rincian: "Berita “[Judul berita contoh 2]”",
  },
  {
    waktu: "04/09/2026, 13.22",
    admin: "Admin Utama",
    aksi: "Arsipkan konten",
    rincian: "Berita “[Berita lama 2025]”",
  },
];

/* ---------- Pesan masuk (halaman lama, tidak ada di mockup) ---------- */
export type StatusPesan = Extract<
  NamaStatus,
  "Belum dibaca" | "Sudah dibaca" | "Sudah ditindaklanjuti"
>;

export const pesanMasuk: { id: number; waktu: string; status: StatusPesan }[] = [
  { id: 1, waktu: "Hari ini", status: "Belum dibaca" },
  { id: 2, waktu: "Hari ini", status: "Belum dibaca" },
  { id: 3, waktu: "Kemarin", status: "Belum dibaca" },
  { id: 4, waktu: "2 hari lalu", status: "Sudah dibaca" },
  { id: 5, waktu: "3 hari lalu", status: "Sudah ditindaklanjuti" },
  { id: 6, waktu: "5 hari lalu", status: "Sudah ditindaklanjuti" },
];
