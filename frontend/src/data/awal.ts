import type {
  Akun,
  JenisId,
  Konten,
  Log,
  PengaturanSpmb,
  Pesan,
  StatusPesan,
} from "@/services/tipe";
import { isoDariWib } from "@/lib/format";
import { sambutan } from "./beranda";
import { faq } from "./faq";
import { KELOMPOK_EKSKUL, KELOMPOK_PROGRAM, PROFIL } from "./jenis-konten";
import { ekstrakurikuler, fasilitas, guru, misi, programSekolah, sejarah, visi } from "./profil";
import { googleForm, nominal, periodeAwal } from "./spmb";

// Data awal yang diisikan ke penyimpanan browser saat pertama kali dibuka, dan
// setiap kali admin memilih "Reset ke data awal".

const DIUBAH = isoDariWib("2026-11-16", "14:05");

function konten(id: string, judul: string, lain: Partial<Konten> = {}): Konten {
  return {
    id,
    judul,
    isi: "",
    tambahan: "",
    status: "Terbit",
    urutan: 0,
    foto: null,
    penulis: "Admin Utama",
    terbitPada: DIUBAH,
    diubah: DIUBAH,
    diarsipkan: null,
    ...lain,
  };
}

const berita = (n: number, kategori: string, tanggal: string) =>
  konten(`be${n}`, `[Judul berita contoh ${n}]`, {
    isi: "[Isi berita]",
    tambahan: kategori,
    terbitPada: isoDariWib(tanggal, "08:40"),
    diubah: isoDariWib(tanggal, "08:40"),
  });

export const kontenAwal: Record<JenisId, Konten[]> = {
  banner: [
    konten("b1", "Tumbuh Berakhlak, Cerdas, dan Cinta Al-Qur'an", {
      urutan: 1,
    }),
  ],
  profil: [
    konten(PROFIL.sambutan, "Sambutan kepala sekolah", { isi: sambutan.isi }),
    konten(PROFIL.sejarah, "Sejarah singkat", { isi: sejarah }),
    konten(PROFIL.visi, "Visi", { isi: visi }),
    konten(PROFIL.misi, "Misi", { isi: misi.join("\n") }),
  ],
  guru: guru.map((g, i) =>
    konten(`g${i + 1}`, g.nama, { tambahan: g.jabatan, urutan: i + 1 }),
  ),
  program: [
    ...programSekolah.map((p, i) =>
      konten(`pr${i + 1}`, p.nama, {
        isi: p.deskripsi,
        tambahan: KELOMPOK_PROGRAM,
        urutan: i + 1,
      }),
    ),
    ...ekstrakurikuler.map((p, i) =>
      konten(`ek${i + 1}`, p.nama, {
        isi: p.deskripsi,
        tambahan: KELOMPOK_EKSKUL,
        urutan: i + 1,
      }),
    ),
  ],
  fasilitas: fasilitas.map((f, i) =>
    konten(`f${i + 1}`, `[${f}]`, { urutan: i + 1 }),
  ),
  berita: [
    berita(2, "Pengumuman", "2026-10-29"),
    berita(3, "Kegiatan", "2026-10-26"),
    berita(4, "Prestasi", "2026-10-23"),
    konten("be0", "[Berita lama 2025]", {
      isi: "[Isi berita]",
      tambahan: "Kegiatan",
      status: "Arsip",
      terbitPada: isoDariWib("2025-09-04", "08:00"),
      diubah: isoDariWib("2026-09-04", "13:22"),
      diarsipkan: isoDariWib("2026-09-04", "13:22"),
    }),
  ],
  galeri: [1, 2, 3, 4, 5, 6].map((n) =>
    konten(`ga${n}`, `[Judul galeri contoh ${n}]`),
  ),
  agenda: [1, 2, 3].map((n) =>
    konten(`ag${n}`, `[Nama agenda contoh ${n}]`, { isi: "[Lokasi · jam]" }),
  ),
  prestasi: [1, 2, 3].map((n) =>
    konten(`ps${n}`, `[Judul prestasi contoh ${n}]`, {
      isi: "[Nama siswa · kelas]",
      tambahan: "[Tingkat lomba]",
    }),
  ),
  faq: faq.map((f, i) =>
    konten(`q${i + 1}`, f.tanya, {
      isi: f.teks ?? f.poin?.join("\n") ?? "",
      urutan: i + 1,
    }),
  ),
};

export const pengaturanAwal: PengaturanSpmb = {
  id: "spmb",
  ...periodeAwal,
  acuanUsia: "2027-07-30",
  usiaTahun: 6,
  usiaBulan: 6,
  sesi: [
    {
      id: "pagi",
      nama: "Sesi pagi",
      tanggal: "2026-11-07",
      mulai: "08:00",
      selesai: "10:00",
      kapasitas: 20,
    },
    {
      id: "siang",
      nama: "Sesi siang",
      tanggal: "2026-11-07",
      mulai: "13:00",
      selesai: "15:00",
      kapasitas: 20,
    },
  ],
  biaya: nominal,
  googleForm,
  grupWa: "",
  sosialisasi: "Sabtu, 10 Oktober 2026 di sekolah (wajib bagi orang tua)",
};

export const akunAwal: Akun[] = [
  {
    id: "1",
    nama: "Admin Utama",
    username: "admin",
    terakhirLogin: "24/11/2026, 09.28",
    utama: true,
    aktif: true,
  },
  {
    id: "2",
    nama: "[Nama Humas PPDB]",
    username: "humas.ppdb",
    terakhirLogin: "belum pernah",
    aktif: true,
  },
  {
    id: "3",
    nama: "Operator Uji",
    username: "operator.uji",
    terakhirLogin: "belum pernah",
    aktif: true,
  },
];

const log = (
  id: string,
  tanggal: string,
  jam: string,
  aksi: string,
  rincian: string,
): Log => ({
  id,
  waktu: isoDariWib(tanggal, jam),
  admin: "Admin Utama",
  aksi,
  rincian,
});

export const logAwal: Log[] = [
  log("l5", "2026-11-24", "09:28", "Login", "Berhasil masuk ke panel admin"),
  log(
    "l4",
    "2026-11-16",
    "14:05",
    "Ubah konten",
    "Banner “Tumbuh Berakhlak, Cerdas, dan Cinta Al-Qur'an”",
  ),
  log(
    "l3",
    "2026-11-04",
    "10:12",
    "Ubah pengaturan",
    "Kapasitas sesi pagi dan siang menjadi 20",
  ),
  log(
    "l2",
    "2026-10-29",
    "08:40",
    "Terbitkan konten",
    "Berita “[Judul berita contoh 2]”",
  ),
  log(
    "l1",
    "2026-09-04",
    "13:22",
    "Arsipkan konten",
    "Berita “[Berita lama 2025]”",
  ),
];

const pesan = (id: string, waktu: string, status: StatusPesan): Pesan => ({
  id,
  waktu,
  status,
  nama: `[Nama pengirim ${id}]`,
  wa: "08xxxxxxxxxx",
  isi: "[Isi pesan lengkap dari pengunjung]",
});

export const pesanAwal: Pesan[] = [
  pesan("1", "Hari ini", "Belum dibaca"),
  pesan("2", "Hari ini", "Belum dibaca"),
  pesan("3", "Kemarin", "Belum dibaca"),
  pesan("4", "2 hari lalu", "Sudah dibaca"),
  pesan("5", "3 hari lalu", "Sudah ditindaklanjuti"),
  pesan("6", "5 hari lalu", "Sudah ditindaklanjuti"),
];
