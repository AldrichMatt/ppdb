import { dariPengguna } from "./sesi";
import { ambilSemua, panggilApi, sumberApi, type Isian } from "./sumber-api";
import { GalatData, type Akun, type Log, type Sumber } from "./tipe";

const teks = (v: unknown) => (v == null ? "" : String(v));

/* ---------- Akun admin: /users/ ---------- */
export const sumberAkun = (): Sumber<Akun> =>
  sumberApi<Akun>({
    jalur: "/users/",
    dari: (d) => ({
      ...dariPengguna(d),
      aktif: d.is_active !== false,
      terakhirLogin: d.last_login ? teks(d.last_login) : null,
    }),
    ke: (a) => ({
      full_name: a.nama,
      username: a.username,
      email: a.email,
      role: a.peran,
      is_active: a.aktif,
      ...(a.sandi && { password: a.sandi }),
    }),
  });

/* ---------- Log aktivitas: /logs/ (hanya dibaca) ---------- */
const MAKS_LOG = 300;

/** Judul atau nama data yang diubah, bila tercatat di log. */
function namaData(d: Isian) {
  for (const data of [d.new_data, d.old_data]) {
    if (data && typeof data === "object") {
      const x = data as Isian;
      const nama = x.title ?? x.name ?? x.full_name ?? x.academic_year ?? x.username;
      if (nama) return teks(nama);
    }
  }
  return "";
}

export const sumberLog = (): Sumber<Log> => ({
  async daftar() {
    return (await ambilSemua("/logs/", MAKS_LOG)).map((d) => {
      const objek = [teks(d.object_type), d.object_id ? `#${d.object_id}` : ""]
        .filter(Boolean)
        .join(" ");
      return {
        id: teks(d.id),
        waktu: teks(d.created_at),
        idAdmin: teks(d.user),
        aksi: teks(d.action),
        objek,
        rincian: namaData(d),
      };
    });
  },
  async simpan() {
    throw new GalatData("Log aktivitas tidak dapat diubah.");
  },
  async hapus() {
    throw new GalatData("Log aktivitas tidak dapat dihapus.");
  },
});

/* ---------- Statistik kunjungan: /stats/ ---------- */
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];

export type Kunjungan = { bulan: string; jumlah: number }[];

/** Jumlah kunjungan per bulan untuk 6 bulan terakhir (bulan ini paling kanan). */
export async function ambilKunjungan(): Promise<Kunjungan> {
  const baris = await ambilSemua("/stats/");
  const kini = new Date();
  const kunci = (th: number, bl: number) => `${th}-${String(bl + 1).padStart(2, "0")}`;
  const hasil = Array.from({ length: 6 }, (_, i) => {
    const t = new Date(kini.getFullYear(), kini.getMonth() - 5 + i, 1);
    return { k: kunci(t.getFullYear(), t.getMonth()), bulan: BULAN[t.getMonth()], jumlah: 0 };
  });
  for (const b of baris) {
    const ke = hasil.find((h) => teks(b.date).startsWith(h.k));
    if (ke) ke.jumlah += Number(b.amount) || 0;
  }
  return hasil.map(({ bulan, jumlah }) => ({ bulan, jumlah }));
}

// Pencatat kunjungan halaman publik. ENDPOINT INI BELUM ADA DI BACKEND (usulan):
// POST /api/stats/hit/ {"page": "/profil"} tanpa login, menambah 1 pada baris
// (tanggal hari ini, halaman) di tabel VisitorStats.
const JALUR_HIT = "/stats/hit/";
const KUNCI_HIT = "sdit-al-hidayah:kunjungan";

export async function catatKunjungan(halaman: string) {
  try {
    const sudah = JSON.parse(sessionStorage.getItem(KUNCI_HIT) ?? "[]") as string[];
    // Satu kali per halaman per sesi browser; "x" berarti endpoint belum ada.
    if (sudah.includes("x") || sudah.includes(halaman)) return;
    sessionStorage.setItem(KUNCI_HIT, JSON.stringify([...sudah, halaman]));
    await panggilApi(JALUR_HIT, "POST", { page: halaman }, { tanpaToken: true });
  } catch {
    // Gagal mencatat tidak boleh mengganggu pengunjung; dicoba lagi di sesi berikutnya.
    try {
      sessionStorage.setItem(KUNCI_HIT, JSON.stringify(["x"]));
    } catch {}
  }
}
