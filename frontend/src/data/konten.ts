// Contoh isi Berita, Galeri, Agenda, Prestasi, dan Arsip.
// Teks dalam [kurung siku] menunggu konten dari sekolah.
export type Berita = {
  id: number;
  kategori: "Pengumuman" | "Kegiatan" | "Prestasi";
  judul: string;
  tanggal: string;
  penulis: string;
};

export const berita: Berita[] = [
  {
    id: 2,
    kategori: "Pengumuman",
    judul: "[Judul berita contoh 2]",
    tanggal: "29 Oktober 2026",
    penulis: "Admin Utama",
  },
  {
    id: 3,
    kategori: "Kegiatan",
    judul: "[Judul berita contoh 3]",
    tanggal: "26 Oktober 2026",
    penulis: "Admin Utama",
  },
  {
    id: 4,
    kategori: "Prestasi",
    judul: "[Judul berita contoh 4]",
    tanggal: "23 Oktober 2026",
    penulis: "Admin Utama",
  },
];

export const galeri = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: n,
  judul: `[Judul galeri contoh ${n}]`,
  keterangan: "[Tanggal kegiatan] · [jumlah] foto",
}));

export const agenda = [1, 2, 3].map((n) => ({
  id: n,
  judul: `[Nama agenda contoh ${n}]`,
  tempat: "[Lokasi · jam]",
}));

export const prestasi = [1, 2, 3].map((n) => ({
  id: n,
  judul: `[Judul prestasi contoh ${n}]`,
  tingkat: "[Tingkat lomba]",
  siswa: "[Nama siswa · kelas]",
}));

export const kategoriArsip = ["Galeri", "Prestasi", "Berita"] as const;

export type KategoriArsip = (typeof kategoriArsip)[number];

export const arsip: {
  id: number;
  tahun: number;
  kategori: KategoriArsip;
  judul: string;
  diarsipkan: string;
}[] = [
  {
    id: 1,
    tahun: 2025,
    kategori: "Berita",
    judul: "[Berita lama 2025]",
    diarsipkan: "4 September 2026",
  },
];
