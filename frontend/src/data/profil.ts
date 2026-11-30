// Teks dalam [kurung siku] menunggu konten dari sekolah.
export const sejarah =
  "[Ringkasan sejarah singkat sekolah: tahun berdiri, yayasan, dan perjalanan sekolah sampai sekarang.]";

export const visi =
  "Mewujudkan Peserta Didik yang Cerdas, Berani, Bertanggung Jawab, dan Peduli Lingkungan dengan Dasar Pendidikan Islam.";

export const misi = [
  "Menyelenggarakan pendidikan yang berlandaskan nilai-nilai Islam untuk membentuk peserta didik yang beriman, bertakwa, dan berakhlakul karimah.",
  "Mengembangkan pembelajaran yang aktif, mendalam, bermakna, dan berpusat pada peserta didik guna mengoptimalkan kecerdasan spiritual, intelektual, emosional, sosial, dan fisik.",
  "Menanamkan budaya literasi, numerasi, riset sederhana, dan pemanfaatan teknologi digital secara bijak sebagai bekal menghadapi tantangan abad ke-21.",
  "[Misi ke-4 dari sekolah]",
  "[Misi ke-5 dari sekolah]",
  "[Misi ke-6 dari sekolah]",
];

export type Guru = { nama: string; jabatan: string };

const guruTerdata: Guru[] = [
  { nama: "M. Tsabit Mujahid, M.Pd.I.", jabatan: "Kepala Sekolah" },
  { nama: "Nia Nurhayati, S.Ag.", jabatan: "Waka Kurikulum" },
  { nama: "Reni Ayu Afriani, A.Md.", jabatan: "Tata Usaha & Humas" },
  { nama: "Muhammad Shadiqul Wa'di, S.Sos.", jabatan: "OPS & Sarpras" },
  {
    nama: "E. Syarah Fatimah A., S.Sos.",
    jabatan: "Guru Kelas 1 Ubay bin Ka’ab",
  },
  { nama: "Titin Nurlela, S.Pd.", jabatan: "Guru Kelas 1 Zaid bin Tsabit" },
  { nama: "Nesty Rosiyanti, S.Pd.", jabatan: "Guru Kelas 2 Sa’ad" },
  { nama: "Fujianti Suryani, S.Pd.", jabatan: "Guru Kelas 2 Abu Ubaidah" },
];

const JUMLAH_GURU = 31;

export const guru: Guru[] = [
  ...guruTerdata,
  ...Array.from({ length: JUMLAH_GURU - guruTerdata.length }, (_, i) => ({
    nama: `[Nama pendidik ${guruTerdata.length + i + 1}]`,
    jabatan: "[Jabatan]",
  })),
];

export type Program = { nama: string; deskripsi: string };

export const programSekolah: Program[] = [
  {
    nama: "Muatan Tarbiyah Diniyyah",
    deskripsi:
      "Pembiasaan ibadah, tahfiz yang terstruktur, tilawah dengan target yang terarah, serta penanaman nilai-nilai tauhid dan akhlak mulia.",
  },
  {
    nama: "Muatan Akademik Nasional",
    deskripsi:
      "Kurikulum nasional yang dipadukan dengan nilai-nilai Islam, melalui literasi, numerasi, kepemimpinan, public speaking, kelas berjalan, market day, hingga aquatik.",
  },
  {
    nama: "Kemitraan Orang Tua",
    deskripsi:
      "DEEP Connect, Kajian Rutin Al-Hidayah, kolaborasi Komite dan Sekolah, serta Bakti Sosial.",
  },
  {
    nama: "Pengembangan Kompetensi Guru",
    deskripsi:
      "Kegiatan pengembangan kompetensi guru untuk membangun budaya belajar dan bertumbuh di kalangan pendidik.",
  },
];

export const ekstrakurikuler: Program[] = Array.from(
  { length: 12 },
  (_, i) => ({
    nama: `[Nama ekskul ${i + 1}]`,
    deskripsi: "[Deskripsi singkat dan jadwal latihan]",
  }),
);

export const fasilitas = [
  "Ruang kelas",
  "Masjid/musala",
  "Perpustakaan",
  "Lapangan/area bermain",
];
