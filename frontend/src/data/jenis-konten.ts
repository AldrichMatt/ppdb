import type { JenisId } from "@/services/tipe";

/** Susunan formulir Kelola konten untuk satu jenis konten. */
export type JenisKonten = {
  kunci: JenisId;
  label: string;
  labelJudul: string;
  maksJudul: number; // mengikuti panjang kolom di backend
  isi?: { label: string; baris: number; wajib?: boolean; min?: number };
  email?: { label: string; petunjuk: string };
  tambahan?: { label: string; wajib?: boolean } & (
    | { tipe: "teks" | "tanggal" }
    | { tipe: "pilihan"; opsi: string[] }
  );
  foto?: {
    label: string;
    rasio: number;
    placeholder: string;
  };
  urutan?: boolean;
  diArsip?: boolean; // muncul di halaman Arsip setelah diarsipkan
  khusus?: boolean; // memakai formulir sendiri (Profil)
};

/** Panjang minimal judul/nama menurut validasi backend. */
export const MIN_JUDUL = 3;

export const KELOMPOK_PROGRAM = "Program sekolah";
export const KELOMPOK_EKSKUL = "Ekstrakurikuler";

// Urutan tab mengikuti urutan menu website: Banner dulu.
export const jenisKonten: JenisKonten[] = [
  {
    kunci: "banner",
    label: "Banner",
    labelJudul: "Judul banner (hanya untuk admin)",
    maksJudul: 200,
    foto: {
      label: "Gambar banner beranda",
      rasio: 16 / 9,
      placeholder: "[Foto kegiatan siswa]",
    },
    urutan: true,
  },
  {
    kunci: "profil",
    label: "Profil",
    labelJudul: "Profil sekolah",
    maksJudul: 100,
    khusus: true,
  },
  {
    kunci: "guru",
    label: "Guru",
    labelJudul: "Nama dan gelar",
    maksJudul: 100,
    tambahan: { label: "Jabatan", tipe: "teks", wajib: true },
    email: {
      label: "Email guru",
      petunjuk: "Wajib diisi dan tidak boleh sama dengan guru lain. Tidak ditampilkan di website.",
    },
    foto: { label: "Foto guru", rasio: 4 / 5, placeholder: "[Foto guru]" },
    urutan: true,
  },
  {
    kunci: "program",
    label: "Program",
    labelJudul: "Nama program",
    maksJudul: 100,
    tambahan: {
      label: "Kelompok",
      tipe: "pilihan",
      opsi: [KELOMPOK_PROGRAM, KELOMPOK_EKSKUL],
    },
    isi: { label: "Deskripsi singkat", baris: 4, wajib: true, min: 10 },
    foto: { label: "Foto program", rasio: 4 / 3, placeholder: "[Foto program]" },
    urutan: true,
  },
  {
    kunci: "fasilitas",
    label: "Fasilitas",
    labelJudul: "Nama fasilitas",
    maksJudul: 100,
    isi: { label: "Deskripsi singkat", baris: 3, wajib: true },
    foto: {
      label: "Foto fasilitas",
      rasio: 4 / 3,
      placeholder: "[Foto fasilitas]",
    },
    urutan: true,
  },
  {
    kunci: "berita",
    label: "Berita",
    labelJudul: "Judul berita",
    maksJudul: 200,
    tambahan: {
      label: "Kategori",
      tipe: "pilihan",
      opsi: ["Pengumuman", "Kegiatan", "Prestasi"],
    },
    isi: { label: "Isi berita", baris: 8, wajib: true },
    foto: { label: "Foto sampul", rasio: 16 / 9, placeholder: "[Foto sampul]" },
    diArsip: true,
  },
  {
    kunci: "galeri",
    label: "Galeri",
    labelJudul: "Judul galeri",
    maksJudul: 200,
    tambahan: { label: "Tanggal kegiatan", tipe: "tanggal" },
    foto: { label: "Foto sampul", rasio: 4 / 3, placeholder: "[Foto galeri]" },
    diArsip: true,
  },
  {
    kunci: "agenda",
    label: "Agenda",
    labelJudul: "Nama agenda",
    maksJudul: 200,
    tambahan: { label: "Tanggal agenda", tipe: "tanggal", wajib: true },
    isi: { label: "Lokasi dan keterangan", baris: 3 },
  },
  {
    kunci: "prestasi",
    label: "Prestasi",
    labelJudul: "Judul prestasi",
    maksJudul: 200,
    tambahan: { label: "Tingkat lomba", tipe: "teks" },
    isi: { label: "Keterangan", baris: 4 },
    foto: {
      label: "Foto prestasi",
      rasio: 4 / 3,
      placeholder: "[Foto prestasi]",
    },
    diArsip: true,
  },
  {
    kunci: "faq",
    label: "FAQ",
    labelJudul: "Pertanyaan",
    maksJudul: 200,
    isi: { label: "Jawaban (satu poin per baris)", baris: 8, wajib: true },
    urutan: true,
  },
];

/** "Berita" menjadi "berita" di tengah kalimat; "FAQ" tetap "FAQ". */
export const namaJenis = (j: JenisKonten) =>
  j.kunci === "faq" ? "FAQ" : j.label.toLowerCase();
