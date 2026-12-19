// Bentuk data yang dipakai seluruh tampilan. Semua data berasal dari API
// backend; penerjemahan ke nama field backend ada di file peta-*.ts.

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

/** Jenis yang berupa daftar. Profil satu baris, jadi punya bentuk sendiri. */
export type JenisDaftar = Exclude<JenisId, "profil">;

export type StatusKonten = "Draft" | "Terbit" | "Arsip";

// x dan y dalam persen lebar/tinggi bingkai, putar dalam derajat.
export type PosisiFoto = { zoom: number; x: number; y: number; putar: number };

export type FotoKonten = {
  src: string; // data URL (foto baru) atau alamat dari API
  asli?: string; // foto sebelum dipotong, selama formulir masih terbuka
  posisi?: PosisiFoto;
};

export type Konten = {
  id: string;
  judul: string;
  isi: string;
  // kategori, jabatan, tanggal, atau tingkat (lihat data/jenis-konten.ts)
  tambahan: string;
  email: string; // hanya untuk guru
  status: StatusKonten;
  urutan: number;
  foto: FotoKonten | null;
  terbitPada: string | null; // ISO; di masa depan berarti terjadwal
  diubah: string; // ISO
  diarsipkan: string | null; // ISO
};

export type ProfilSekolah = {
  id: string; // "" bila profil belum dibuat di server
  namaSekolah: string;
  kepalaSekolah: string;
  fotoKepala: FotoKonten | null;
  sambutan: string;
  sejarah: string;
  visi: string;
  misi: string[];
  alamat: string;
  telepon: string;
  email: string;
  mapsEmbed: string;
  sosial: Record<string, string>; // nama → tautan, mis. Instagram → https://…
};

export type Sesi = {
  id: string; // "" untuk sesi yang belum disimpan
  kode: string; // dipakai Spreadsheet dan saat orang tua memilih sesi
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
  id: string; // "" bila periode belum dibuat di server
  aktif: boolean; // sakelar buka/tutup pendaftaran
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
  spreadsheet: string; // hanya terbaca oleh admin
  appsScript: string; // hanya dikirim, tidak pernah ditampilkan ulang
  grupWa: string;
  sosialisasi: string;
};

export type Peran = "admin" | "utama";

export type Pengguna = {
  id: string;
  nama: string;
  username: string;
  email: string;
  peran: Peran;
};

export type Akun = Pengguna & {
  aktif: boolean;
  terakhirLogin: string | null; // ISO
  sandi?: string; // hanya saat menambah akun atau mengganti kata sandi
};

export type Log = {
  id: string;
  waktu: string; // ISO
  idAdmin: string;
  aksi: string;
  objek: string;
  rincian: string;
};

/** Tempat data disimpan, mis. satu endpoint REST. */
export type Sumber<T> = {
  daftar(): Promise<T[]>;
  simpan(item: T, baru: boolean): Promise<T>;
  hapus(id: string): Promise<void>;
};

/** Kesalahan dengan pesan yang aman ditampilkan ke pengguna. */
export class GalatData extends Error {
  constructor(
    pesan: string,
    /** Kode HTTP dari server, bila ada. */
    readonly kode?: number,
    /** true bila alamatnya belum ada di server (404 tanpa JSON). */
    readonly belumAda = false,
  ) {
    super(pesan);
  }
}

export const pesanGalat = (e: unknown) =>
  e instanceof GalatData
    ? e.message
    : "Terjadi kesalahan saat memproses data. Coba lagi.";
