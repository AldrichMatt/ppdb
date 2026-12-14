import { bulanTahun } from "@/lib/format";
import type { KodeBiaya, PengaturanSpmb } from "@/services/tipe";

// Nilai awal pengaturan SPMB (lihat data/awal.ts).
export const periodeAwal = {
  aktif: true,
  tahunAjaran: "2027/2028",
  buka: "2026-10-01",
  tutup: "2026-10-30",
  kuota: 40,
};

export const googleForm =
  "https://docs.google.com/forms/d/e/1FAIpQLSeKhLJ4vhmLIQsuE6bzX1A9oJEY5jTv3OLV3rWurWphPSz4LA/viewform?embedded=true";

const TOLERANSI_AWAL = {
  acuan: "2027-07-30",
  bulan: 6 * 12 + 6,
  teks: " Toleransi maksimal lahir pada Februari 2021.",
};

export function syaratUsia(p: PengaturanSpmb) {
  // Toleransi ditetapkan sekolah, jadi hanya berlaku untuk syarat aslinya.
  const asli =
    p.acuanUsia === TOLERANSI_AWAL.acuan &&
    p.usiaTahun * 12 + p.usiaBulan === TOLERANSI_AWAL.bulan;
  return {
    judul: `Usia minimal ${p.usiaTahun} tahun${p.usiaBulan ? ` ${p.usiaBulan} bulan` : ""}`,
    isi: `pada ${bulanTahun(p.acuanUsia)}.${asli ? TOLERANSI_AWAL.teks : ""}`,
  };
}

export const syaratLain = [
  {
    judul: "Verifikasi data di sekolah",
    isi: "Setelah mengisi formulir online, orang tua/wali wajib datang ke sekolah pada 1–2 Oktober 2026 dengan membawa akta kelahiran asli.",
  },
  {
    judul: "Nomor WhatsApp aktif orang tua",
    isi: "Untuk informasi dan pengumuman tahapan SPMB dari sekolah.",
  },
];

export type TahapSpmb = {
  tanggal: string;
  judul: string;
  wajib?: boolean;
  khusus?: string;
  poin: string[];
  catatan?: string;
};

export const alur: TahapSpmb[] = [
  {
    tanggal: "Juli – September 2026",
    judul: "Pra-pendaftaran online",
    poin: [
      "Mengisi Google Form pra-pendaftaran SPMB lewat website.",
      "Setelah mengisi, orang tua/wali wajib datang ke sekolah pada 1–2 Oktober untuk verifikasi data.",
    ],
  },
  {
    tanggal: "1–2 Oktober 2026",
    judul: "Verifikasi data & pendaftaran resmi",
    poin: [
      "Datang ke sekolah untuk verifikasi data.",
      "Mengisi buku pendaftaran manual.",
      "Menunjukkan akta kelahiran asli.",
      "Tidak ada biaya apa pun.",
    ],
  },
  {
    tanggal: "10 Oktober 2026",
    judul: "Sosialisasi orang tua",
    wajib: true,
    poin: [
      "Pemaparan visi, program sekolah, school tour, dan sistem pembelajaran.",
      "Penjelasan tahapan seleksi dan tata tertib.",
      "Penyampaian biaya formulir, psikotes, dan biaya SPMB 2027–2028.",
    ],
  },
  {
    tanggal: "12–16 Oktober 2026",
    judul: "Pendaftaran psikotes",
    poin: [
      "Pengambilan dan pengembalian formulir fisik di sekolah.",
      "Pembayaran biaya formulir dan psikotes.",
      "Mohon hadir sesuai rentang tanggal agar ananda terdaftar.",
    ],
    catatan:
      "Formulir khusus untuk calon siswa yang terdaftar saat verifikasi dan tidak dapat dipindahtangankan.",
  },
  {
    tanggal: "24 Oktober 2026",
    judul: "Sit in",
    wajib: true,
    khusus: "Non RA Al-Hidayah Logam",
    poin: [
      "Observasi kelas peserta didik.",
      "Wajib diikuti peserta dari luar RA Al-Hidayah Logam.",
    ],
  },
  {
    tanggal: "7 November 2026",
    judul: "Psikotes & wawancara orang tua",
    wajib: true,
    poin: [
      "Psikotes calon peserta didik.",
      "Wawancara bersama orang tua.",
      "Menjadi bagian dari proses seleksi.",
    ],
    catatan:
      "Apabila jumlah peserta melebihi kapasitas, pelaksanaan dapat diperpanjang 1 (satu) hari untuk menjaga kualitas asesmen dan objektivitas proses seleksi.",
  },
  {
    tanggal: "12 Desember 2026",
    judul: "Pengumuman hasil seleksi",
    poin: [
      "Penyampaian hasil seleksi.",
      "Feedback perkembangan calon peserta didik.",
    ],
  },
  {
    tanggal: "14–16 Desember 2026",
    judul: "Daftar ulang peserta lolos",
    poin: [
      "Pembayaran administrasi.",
      "Melengkapi dokumen daftar ulang.",
      "Mengamankan kuota penerimaan.",
    ],
  },
  {
    tanggal: "17–21 Desember 2026",
    judul: "Daftar ulang waiting list",
    poin: [
      "Berlaku bagi calon peserta didik pada daftar tunggu.",
      "Mengisi kuota dari peserta yang mengundurkan diri.",
    ],
  },
];

// Nominal biaya awal (rupiah). Admin mengubahnya di Pengaturan SPMB.
export const nominal: Record<KodeBiaya, number> = {
  pendaftaran: 150_000,
  psikotes: 400_000,
  pangkalPutra: 9_700_000,
  pangkalPutri: 9_950_000,
  nafaqah: 575_000,
  kegiatan: 2_675_000,
};

export type KartuBiaya = {
  judul: string;
  waktu: string;
  utama?: boolean;
  peringatan?: string;
  rincian: { nama: string; ket?: string; nilai: number }[];
};

export function kartuBiaya(n: Record<KodeBiaya, number>): KartuBiaya[] {
  const rincianPendidikan = [
    { nama: "Nafaqah / NPP Juli", nilai: n.nafaqah },
    { nama: "Kegiatan & bahan ajar (1 tahun)", nilai: n.kegiatan },
  ];

  return [
    {
      judul: "Biaya formulir",
      waktu: "Saat ambil formulir, 12–16 Okt 2026",
      utama: true,
      peringatan: "Tidak bisa dicicil dan tidak dapat dipindahtangankan.",
      rincian: [
        { nama: "Pendaftaran", nilai: n.pendaftaran },
        { nama: "Psikotes", nilai: n.psikotes },
      ],
    },
    {
      judul: "Ikhwan / putra",
      waktu: "Setelah dinyatakan lulus seleksi",
      rincian: [
        {
          nama: "Uang pangkal",
          ket: "Termasuk 5 stel seragam",
          nilai: n.pangkalPutra,
        },
        ...rincianPendidikan,
      ],
    },
    {
      judul: "Akhwat / putri",
      waktu: "Setelah dinyatakan lulus seleksi",
      rincian: [
        {
          nama: "Uang pangkal",
          ket: "Termasuk 5 stel seragam dan kerudung",
          nilai: n.pangkalPutri,
        },
        ...rincianPendidikan,
      ],
    },
  ];
}

export const totalBiaya = (k: KartuBiaya) =>
  k.rincian.reduce((jumlah, r) => jumlah + r.nilai, 0);

export const skemaBayar = [
  {
    label: "Skema 1",
    judul: "Bayar lunas",
    isi: "Lunas di bulan Desember 2026.",
  },
  {
    label: "Skema 2",
    judul: "Bayar bertahap",
    isi: "50% di bulan Desember 2026, sisanya dapat dicicil hingga bulan Juni 2027.",
  },
  {
    label: "Potongan",
    judul: "Ada keringanan biaya",
    isi: "Untuk calon siswa yang punya kakak di SDIT Al-Hidayah Logam atau lanjutan dari RA Al-Hidayah Logam. S&K berlaku.",
  },
];
