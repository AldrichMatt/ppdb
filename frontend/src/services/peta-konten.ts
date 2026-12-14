import { KELOMPOK_EKSKUL, KELOMPOK_PROGRAM, PROFIL } from "@/data/jenis-konten";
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
  type JenisId,
  type Konten,
  type StatusKonten,
  type Sumber,
} from "./tipe";

// Penerjemah Konten <-> model backend (branch main, 30 November 2026). Alamat
// endpoint masih perkiraan karena API-nya belum ada. Saat kontrak API keluar,
// cukup sesuaikan file ini; formulir dan halaman tidak perlu diubah.

// Teks yang dikirim bersama foto (multipart) kembali dengan baris baru \r\n.
const teks = (v: unknown) =>
  v == null ? "" : String(v).replace(/\r\n/g, "\n");
const angka = (v: unknown) => Number(v) || 0;
const waktu = (v: unknown) => (v ? String(v) : null);

const bacaFoto = (v: unknown): FotoKonten | null =>
  // Alamat media relatif ("/media/…") dimulai dari alamat backend.
  v ? { src: new URL(String(v), API_URL).href } : null;

/** Foto lama (alamat http) tidak dikirim ulang; null berarti dihapus. */
const tulisFoto = (f: FotoKonten | null) =>
  f === null ? null : f.src.startsWith("data:") ? f.src : undefined;

const dasar = (d: Isian): Konten => ({
  id: teks(d.id),
  judul: "",
  isi: "",
  tambahan: "",
  status: "Terbit",
  urutan: angka(d.order),
  foto: bacaFoto(d.image),
  penulis: "Admin",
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

const slug = (judul: string) =>
  `${judul
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 190)}-${Date.now().toString(36)}`;

type JenisContent = Exclude<
  JenisId,
  "profil" | "guru" | "program" | "fasilitas"
>;

function petaContent(jenis: JenisContent): Peta<Konten> {
  // Berita memakai Category (foreign key), jadi namanya dicari dulu.
  let kategori: { id: unknown; nama: string }[] = [];

  function bacaTambahan(d: Isian) {
    if (jenis === "berita")
      return kategori.find((k) => k.id === d.category)?.nama ?? "";
    if (jenis === "galeri" || jenis === "agenda")
      return d.date_of_event ? tanggalWib(teks(d.date_of_event)) : "";
    return jenis === "prestasi" ? teks(d.description) : "";
  }

  function tulisTambahan(k: Konten): Isian {
    if (jenis === "berita") {
      const c = kategori.find((x) => x.nama === k.tambahan);
      if (!c)
        throw new GalatData(`Kategori “${k.tambahan}” belum ada di server.`);
      return { category: c.id };
    }
    if (jenis === "galeri" || jenis === "agenda")
      return { date_of_event: k.tambahan ? isoDariWib(k.tambahan) : null };
    return jenis === "prestasi" ? { description: k.tambahan } : {};
  }

  return {
    jalur: "/contents/",
    saring: `?type=${jenis}`,
    async siapkan() {
      if (jenis !== "berita" || kategori.length > 0) return;
      kategori = (await ambilSemua("/categories/")).map((c) => ({
        id: c.id,
        nama: teks(c.name),
      }));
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
    ke: (k, baru) => ({
      type: jenis,
      title: k.judul,
      content: k.isi,
      status: keStatus[k.status],
      order: k.urutan,
      image: tulisFoto(k.foto),
      published_at: k.terbitPada,
      archived_at: k.diarsipkan,
      ...tulisTambahan(k),
      ...(baru && { slug: slug(k.judul) }),
    }),
  };
}

/* ---------- Teachers, Program, Facility ---------- */
const petaGuru: Peta<Konten> = {
  jalur: "/teachers/",
  dari: (d) => ({
    ...dasar(d),
    judul: teks(d.full_name),
    tambahan: teks(d.position),
    status: d.active === false ? "Draft" : "Terbit",
  }),
  ke: (k) => ({
    full_name: k.judul,
    position: k.tambahan,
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

/* ---------- SchoolProfile: satu baris dipecah menjadi empat bagian ---------- */
function sumberProfil(): Sumber<Konten> {
  const jalur = "/school-profile/";
  let idServer = "";

  function pecah(d: Isian): Konten[] {
    idServer = teks(d.id);
    const misi = Array.isArray(d.mission) ? d.mission.join("\n") : "";
    const bagian = (id: string, judul: string, isi: string): Konten => ({
      ...dasar(d),
      id,
      judul,
      isi,
      foto: id === PROFIL.sambutan ? bacaFoto(d.headmaster_image) : null,
    });
    return [
      bagian(
        PROFIL.sambutan,
        "Sambutan kepala sekolah",
        teks(d.welcome_message),
      ),
      bagian(PROFIL.sejarah, "Sejarah singkat", teks(d.history)),
      bagian(PROFIL.visi, "Visi", teks(d.vision)),
      bagian(PROFIL.misi, "Misi", misi),
    ];
  }

  function keServer(k: Konten): Isian {
    switch (k.id) {
      case PROFIL.sambutan:
        return { welcome_message: k.isi, headmaster_image: tulisFoto(k.foto) };
      case PROFIL.sejarah:
        return { history: k.isi };
      case PROFIL.visi:
        return { vision: k.isi };
      default:
        return { mission: k.isi.split("\n").filter(Boolean) };
    }
  }

  async function daftar() {
    const [d] = await ambilSemua(jalur);
    if (!d) throw new GalatData("Profil sekolah belum diisi di server.");
    return pecah(d);
  }

  return {
    daftar,
    async simpan(k) {
      if (!idServer) await daftar();
      const d = await panggilApi<Isian>(
        `${jalur}${idServer}/`,
        "PATCH",
        await siapkanIsian(keServer(k)),
      );
      return pecah(d).find((x) => x.id === k.id) ?? k;
    },
    async hapus() {
      throw new GalatData("Bagian profil tidak dapat dihapus.");
    },
  };
}

/* ---------- Pemilih ---------- */
export function sumberKontenApi(jenis: JenisId): Sumber<Konten> {
  switch (jenis) {
    case "profil":
      return sumberProfil();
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

/** Status yang dikenal model backend; Program dan Facility belum punya status. */
export function statusApi(jenis: JenisId): StatusKonten[] {
  if (jenis === "program" || jenis === "fasilitas" || jenis === "profil")
    return ["Terbit"];
  return jenis === "guru" ? ["Draft", "Terbit"] : ["Draft", "Terbit", "Arsip"];
}
