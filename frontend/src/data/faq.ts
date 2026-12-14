import { rupiah } from "@/lib/format";
import { programSekolah } from "./profil";
import { kartuBiaya, nominal, totalBiaya } from "./spmb";

export type Faq = { tanya: string; teks?: string; poin?: string[] };

// Urutan: Apa, Kapan, Berapa. Mockup hanya memuat jawaban pertama; jawaban lain
// disusun dari isi halaman SPMB dan Profil, perlu dicek ulang oleh sekolah.
export const faq: Faq[] = [
  {
    tanya: "Apa saja tahapan SPMB?",
    poin: [
      "Pra-pendaftaran online (Juli–September 2026)",
      "Verifikasi data di sekolah (1–2 Oktober)",
      "Sosialisasi orang tua, wajib (10 Oktober)",
      "Pendaftaran psikotes dan pembayaran formulir (12–16 Oktober)",
      "Sit in untuk peserta non RA Al-Hidayah Logam (24 Oktober)",
      "Psikotes dan wawancara orang tua (7 November)",
      "Pengumuman hasil seleksi (12 Desember)",
      "Daftar ulang (14–21 Desember)",
    ],
  },
  {
    tanya: "Apa saja program yang ada di sekolah?",
    poin: programSekolah.map((p) => `${p.nama}: ${p.deskripsi}`),
  },
  {
    tanya: "Apakah pembayaran bisa online?",
    teks: "Tidak. Pembayaran dilakukan langsung di sekolah.",
  },
  {
    tanya: "Kapan SPMB dibuka?",
    teks: "Pra-pendaftaran online dibuka bulan Juli sampai September, lalu dilanjutkan verifikasi data di sekolah pada awal Oktober.",
  },
  {
    tanya: "Berapa usia minimal calon siswa kelas 1?",
    poin: [
      "Minimal 6 tahun 6 bulan pada Juli 2027.",
      "Toleransi maksimal lahir pada Februari 2021.",
    ],
  },
  {
    tanya: "Berapa kuota penerimaan?",
    poin: ["Kuota kelas 1 sebanyak 40 siswa."],
  },
  {
    tanya: "Berapa rincian biaya masuk SDIT Al-Hidayah?",
    poin: kartuBiaya(nominal).map((b) => {
      const isi = b.rincian
        .map((r) => `${r.nama} ${rupiah(r.nilai)}`)
        .join(", ");
      return `${b.judul}: ${rupiah(totalBiaya(b))} (${isi})`;
    }),
  },
];
