import { KELOMPOK_EKSKUL, KELOMPOK_PROGRAM } from "@/data/jenis-konten";
import { isoDariWib, tanggalWib } from "@/lib/format";
import {
  ambilSemua,
  API_URL,
  panggilApi,
  siapkanIsian,
  sumberApi,
  type Isian,
  type Peta,
} from "./sumber-api";
import {
  GalatData,
  type FotoKonten,
  type JenisDaftar,
  type Konten,
  type ProfilSekolah,
  type StatusKonten,
  type Sumber,
} from "./tipe";
import { bacaSesi } from "./token";

// Penerjemah Konten <-> API backend Django (docs/Dashboard Sekolah API.yaml).
// Bila nama field di backend berubah, cukup sesuaikan file ini.

// Teks yang dikirim bersama foto (multipart) kembali dengan baris baru \r\n.
const teks = (v: unknown) =>
  v == null ? "" : String(v).replace(/\r\n/g, "\n");
const angka = (v: unknown) => Number(v) || 0;
const waktu = (v: unknown) => (v ? String(v) : null);

export const bacaFoto = (v: unknown): FotoKonten | null =>
  // Alamat media relatif ("/media/…") dimulai dari alamat backend.
  v ? { src: new URL(String(v), API_URL || undefined).href } : null;

/** Foto lama (alamat http) tidak dikirim ulang; null berarti dihapus. */
export const tulisFoto = (f: FotoKonten | null) =>
  f === null ? null : f.src.startsWith("data:") ? f.src : undefined;

/** Id akun yang sedang masuk, untuk kolom pembuat dan pengubah. */
function idSaya() {
  const id = bacaSesi()?.pengguna?.id;
  if (!id) throw new GalatData("Sesi Anda sudah berakhir. Silakan masuk lagi.");
  return Number(id);
}

export const buatSlug = (judul: string, panjang = 190) =>
  judul
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, panjang);

const dasar = (d: Isian): Konten => ({
  id: teks(d.id),
  judul: "",
  isi: "",
  tambahan: "",
  email: "",
  status: "Terbit",
  urutan: angka(d.order),
  foto: bacaFoto(d.image),
  terbitPada: waktu(d.created_at),
  diubah: teks(d.updated_at ?? d.created_at),
  diarsipkan: null,
});

/* ---------- Content: berita, galeri, agenda, prestasi, faq, banner ---------- */
const keStatus: Record<StatusKonten, string> = {
  Draft: "draft",
  Terbit: "terbit",
  Arsip: "diarsipkan",
};
const dariStatus = (v: unknown): StatusKonten =>
  v === "terbit" ? "Terbit" : v === "diarsipkan" ? "Arsip" : "Draft";

type JenisContent = Exclude<JenisDaftar, "guru" | "program" | "fasilitas">;

/* Kategori berita (tabel Category). Daftarnya hanya bisa dibaca admin, jadi
   pengunjung memakai category_name bila backend mengirimkannya. */
type Kategori = { id: unknown; nama: string };
let kategori: Kategori[] | null = null;
// Apakah daftar kategori dimuat saat sedang login. Daftar dimuat ulang setelah
// masuk atau keluar, supaya daftar kosong milik pengunjung tidak terbawa ke
// panel admin (kalau terbawa, kategori berita salah saat disunting). Yang dicek
// adanya sesi, bukan data akun, karena data akun baru terisi setelah /auth/me/.
let kategoriSaatMasuk: boolean | null = null;

function cocokkanSesiKategori() {
  const masuk = bacaSesi() !== null;
  if (masuk !== kategoriSaatMasuk) {
    kategori = null;
    kategoriSaatMasuk = masuk;
  }
  return masuk;
}

async function muatKategori() {
  // Pengunjung tidak boleh membaca /categories/; nama kategori diambil dari
  // category_name bila backend mengirimkannya.
  if (!cocokkanSesiKategori()) {
    kategori = [];
    return;
  }
  try {
    kategori = (await ambilSemua("/categories/")).map((c) => ({
      id: c.id,
      nama: teks(c.name),
    }));
  } catch (e) {
    // Sesi lama yang sudah tidak berlaku: perlakukan seperti pengunjung supaya
    // halaman publik tetap tampil.
    const ditolak =
      e instanceof GalatData && (e.kode === 401 || e.kode === 403);
    if (ditolak || bacaSesi() === null) {
      kategori = [];
      kategoriSaatMasuk = bacaSesi() !== null;
      return;
    }
    // Admin harus melihat kategori yang benar sebelum menyunting berita.
    kategori = null;
    throw e;
  }
}

const cariKategori = (nama: string) =>
  kategori?.find((k) => k.nama.toLowerCase() === nama.toLowerCase());

/** Id kategori untuk nama ini; dibuat di server bila belum ada. */
async function idKategori(nama: string) {
  cocokkanSesiKategori();
  if (!cariKategori(nama)) await muatKategori();
  const ada = cariKategori(nama);
  if (ada) return ada.id;
  const baru = await panggilApi<Isian>("/categories/", "POST", {
    name: nama,
    slug: buatSlug(nama, 60),
  });
  kategori = [...(kategori ?? []), { id: baru.id, nama }];
  return baru.id;
}

function petaContent(jenis: JenisContent): Peta<Konten> {
  function bacaTambahan(d: Isian) {
    if (jenis === "berita")
      return d.category_name != null
        ? teks(d.category_name)
        : (kategori?.find((k) => k.id === d.category)?.nama ?? "");
    if (jenis === "galeri" || jenis === "agenda")
      return d.date_of_event ? tanggalWib(teks(d.date_of_event)) : "";
    return jenis === "prestasi" ? teks(d.description) : "";
  }

  async function tulisTambahan(k: Konten): Promise<Isian> {
    if (jenis === "berita")
      return { category: k.tambahan ? await idKategori(k.tambahan) : null };
    if (jenis === "galeri" || jenis === "agenda")
      return { date_of_event: k.tambahan ? isoDariWib(k.tambahan) : null };
    return jenis === "prestasi" ? { description: k.tambahan } : {};
  }

  return {
    jalur: "/contents/",
    saring: `?type=${jenis}`,
    // Backend belum menyaring ?type=, jadi disaring lagi di sini.
    pilih: (d) => d.type === jenis,
    async siapkan() {
      if (jenis !== "berita") return;
      cocokkanSesiKategori();
      if (kategori === null) await muatKategori();
    },
    dari: (d) => ({
      ...dasar(d),
      judul: teks(d.title),
      isi: teks(d.content),
      tambahan: bacaTambahan(d),
      status: dariStatus(d.status),
      terbitPada: waktu(d.published_at),
      diarsipkan: waktu(d.archived_at),
    }),
    async ke(k, baru) {
      const saya = idSaya();
      return {
        type: jenis,
        title: k.judul,
        content: k.isi,
        status: keStatus[k.status],
        order: k.urutan,
        image: tulisFoto(k.foto),
        published_at: k.terbitPada,
        archived_at: k.diarsipkan,
        ...(await tulisTambahan(k)),
        ...(baru && {
          slug: `${buatSlug(k.judul) || jenis}-${Date.now().toString(36)}`,
          made_by: saya,
        }),
        updated_by: saya,
      };
    },
  };
}

/* ---------- Teachers, Program, Facility ---------- */
const petaGuru: Peta<Konten> = {
  jalur: "/teachers/",
  dari: (d) => ({
    ...dasar(d),
    judul: teks(d.full_name),
    tambahan: teks(d.position),
    email: teks(d.email),
    status: d.active === false ? "Draft" : "Terbit",
  }),
  ke: (k) => ({
    full_name: k.judul,
    position: k.tambahan,
    email: k.email,
    order: k.urutan,
    active: k.status === "Terbit",
    image: tulisFoto(k.foto),
  }),
};

const petaProgram: Peta<Konten> = {
  jalur: "/programs/",
  dari: (d) => ({
    ...dasar(d),
    judul: teks(d.name),
    isi: teks(d.description),
    tambahan: d.type === "ekstrakurikuler" ? KELOMPOK_EKSKUL : KELOMPOK_PROGRAM,
  }),
  ke: (k) => ({
    name: k.judul,
    description: k.isi,
    type: k.tambahan === KELOMPOK_EKSKUL ? "ekstrakurikuler" : "program",
    order: k.urutan,
    image: tulisFoto(k.foto),
  }),
};

const petaFasilitas: Peta<Konten> = {
  jalur: "/facilities/",
  dari: (d) => ({
    ...dasar(d),
    judul: teks(d.name),
    isi: teks(d.description),
  }),
  ke: (k) => ({
    name: k.judul,
    description: k.isi,
    order: k.urutan,
    image: tulisFoto(k.foto),
  }),
};

/* ---------- Pemilih ---------- */
export function sumberKontenApi(jenis: JenisDaftar): Sumber<Konten> {
  switch (jenis) {
    case "guru":
      return sumberApi(petaGuru);
    case "program":
      return sumberApi(petaProgram);
    case "fasilitas":
      return sumberApi(petaFasilitas);
    default:
      return sumberApi(petaContent(jenis));
  }
}

/** Status yang dikenal backend; Program dan Facility belum punya status. */
export function statusApi(jenis: JenisDaftar): StatusKonten[] {
  if (jenis === "program" || jenis === "fasilitas") return ["Terbit"];
  return jenis === "guru" ? ["Draft", "Terbit"] : ["Draft", "Terbit", "Arsip"];
}

/* ---------- SchoolProfile: satu baris ---------- */
const JALUR_PROFIL = "/school-profiles/";

function dariProfil(d: Isian): ProfilSekolah {
  const misi = Array.isArray(d.mission)
    ? d.mission.map(teks)
    : teks(d.mission).split("\n");
  const sosial =
    d.socials && typeof d.socials === "object" && !Array.isArray(d.socials)
      ? Object.fromEntries(
          Object.entries(d.socials).map(([k, v]) => [k, teks(v)]),
        )
      : {};
  return {
    id: teks(d.id),
    namaSekolah: teks(d.school_name),
    kepalaSekolah: teks(d.headmaster_name),
    fotoKepala: bacaFoto(d.headmaster_image),
    sambutan: teks(d.welcome_message),
    sejarah: teks(d.history),
    visi: teks(d.vision),
    misi: misi.map((m) => m.trim()).filter(Boolean),
    alamat: teks(d.address),
    telepon: teks(d.phone_number),
    email: teks(d.email),
    mapsEmbed: teks(d.maps_embed),
    sosial,
  };
}

const keProfil = (p: ProfilSekolah): Isian => ({
  school_name: p.namaSekolah,
  headmaster_name: p.kepalaSekolah,
  headmaster_image: tulisFoto(p.fotoKepala),
  welcome_message: p.sambutan,
  history: p.sejarah,
  vision: p.visi,
  mission: p.misi,
  address: p.alamat,
  phone_number: p.telepon,
  email: p.email,
  maps_embed: p.mapsEmbed,
  socials: Object.fromEntries(
    Object.entries(p.sosial).filter(([, url]) => url.trim()),
  ),
});

export function sumberProfil(): Sumber<ProfilSekolah> {
  // Yang dikirim saat mengubah hanya field yang berubah.
  let terakhir: ProfilSekolah | null = null;

  async function daftar() {
    const semua = await ambilSemua(JALUR_PROFIL);
    const d = semua[0];
    terakhir = d ? dariProfil(d) : null;
    return terakhir ? [terakhir] : [];
  }

  return {
    daftar,
    async simpan(p, baru) {
      const isian = keProfil(p);
      let kirim = isian;
      if (!baru) {
        if (!terakhir) await daftar();
        const lama = terakhir ? keProfil(terakhir) : {};
        kirim = Object.fromEntries(
          Object.entries(isian).filter(
            ([k, v]) =>
              v !== undefined && JSON.stringify(v) !== JSON.stringify(lama[k]),
          ),
        );
      }
      const d = await panggilApi<Isian>(
        baru ? JALUR_PROFIL : `${JALUR_PROFIL}${p.id}/`,
        baru ? "POST" : "PATCH",
        await siapkanIsian(kirim),
      );
      terakhir = dariProfil(d);
      return terakhir;
    },
    async hapus() {
      throw new GalatData("Profil sekolah tidak dapat dihapus.");
    },
  };
}
