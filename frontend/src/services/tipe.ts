// Bentuk data yang dipakai seluruh tampilan. Sumbernya boleh browser atau API;
// penerjemahan ke nama field backend ada di peta-konten.ts dan peta-spmb.ts.

export type JenisId =
  | "banner"
  | "profil"
  | "guru"
  | "program"
  | "fasilitas"
  | "berita"
  | "galeri"
  | "agenda"
  | "prestasi"
  | "faq";

export type StatusKonten = "Draft" | "Terbit" | "Arsip";

// x dan y dalam persen lebar/tinggi bingkai, putar dalam derajat.
export type PosisiFoto = { zoom: number; x: number; y: number; putar: number };

export type FotoKonten = {
  src: string; // hasil potongan yang ditampilkan (data URL atau alamat dari API)
  asli?: string; // foto sebelum dipotong, supaya posisinya bisa diatur lagi
  posisi?: PosisiFoto;
};

export type Konten = {
  id: string;
  judul: string;
  isi: string;
  // kategori, jabatan, tanggal, atau tingkat (lihat data/jenis-konten.ts)
  tambahan: string;
  status: StatusKonten;
  urutan: number;
  foto: FotoKonten | null;
  penulis: string;
  terbitPada: string | null; // ISO; di masa depan berarti terjadwal
  diubah: string; // ISO
  diarsipkan: string | null; // ISO
};

export type Sesi = {
  id: string;
  nama: string;
  tanggal: string; // YYYY-MM-DD
  mulai: string; // HH:MM
  selesai: string; // HH:MM
  kapasitas: number;
};

export type KodeBiaya =
  | "pendaftaran"
  | "psikotes"
  | "pangkalPutra"
  | "pangkalPutri"
  | "nafaqah"
  | "kegiatan";

export type PengaturanSpmb = {
  id: string;
  aktif: boolean;
  tahunAjaran: string;
  buka: string; // YYYY-MM-DD
  tutup: string; // YYYY-MM-DD
  kuota: number;
  acuanUsia: string; // YYYY-MM-DD
  usiaTahun: number;
  usiaBulan: number;
  sesi: Sesi[];
  biaya: Record<KodeBiaya, number>;
  googleForm: string;
  grupWa: string;
  sosialisasi: string;
};

/** Sesi yang dipilih pendaftar; id = nomor pendaftaran. */
export type PilihanSesi = { id: string; sesiId: string };

export type Akun = {
  id: string;
  nama: string;
  username: string;
  terakhirLogin: string;
  utama?: boolean;
  aktif: boolean;
};

export type Log = {
  id: string;
  waktu: string; // ISO
  admin: string;
  aksi: string;
  rincian: string;
};

export type StatusPesan =
  | "Belum dibaca"
  | "Sudah dibaca"
  | "Sudah ditindaklanjuti";

export type Pesan = {
  id: string;
  nama: string;
  wa: string;
  isi: string;
  waktu: string;
  status: StatusPesan;
};

/** Tempat data disimpan. Sumber lokal dan API mengikuti bentuk yang sama. */
export type Sumber<T> = {
  daftar(): Promise<T[]>;
  simpan(item: T, baru: boolean): Promise<T>;
  hapus(id: string): Promise<void>;
};

/** Kesalahan dengan pesan yang aman ditampilkan ke pengguna. */
export class GalatData extends Error {}

export const pesanGalat = (e: unknown) =>
  e instanceof GalatData
    ? e.message
    : "Terjadi kesalahan saat memproses data. Coba lagi.";
