import { GalatData, type Sumber } from "./tipe";
import { API_URL, perbaruiToken, tokenAkses } from "./token";

export { API_URL };

export type Isian = Record<string, unknown>;

/* ---------- Pesan kesalahan dari server ---------- */
// Backend membungkus kesalahan menjadi {success, message, errors, status_code}.
// Pesan validasi bawaan Django REST Framework masih berbahasa Inggris, jadi yang
// umum diterjemahkan di sini.

const LABEL: Record<string, string> = {
  title: "Judul",
  slug: "Slug",
  content: "Isi",
  description: "Keterangan",
  category: "Kategori",
  image: "Foto",
  date_of_event: "Tanggal",
  location: "Lokasi",
  status: "Status",
  order: "Urutan",
  published_at: "Waktu terbit",
  archived_at: "Waktu arsip",
  made_by: "Pembuat",
  updated_by: "Pengubah",
  full_name: "Nama",
  email: "Email",
  phone: "Telepon",
  position: "Jabatan",
  active: "Status",
  name: "Nama",
  type: "Jenis",
  school_name: "Nama sekolah",
  history: "Sejarah",
  vision: "Visi",
  mission: "Misi",
  welcome_message: "Sambutan",
  headmaster_name: "Nama kepala sekolah",
  headmaster_image: "Foto kepala sekolah",
  address: "Alamat",
  phone_number: "Nomor telepon",
  socials: "Media sosial",
  maps_embed: "Google Maps",
  academic_year: "Tahun ajaran",
  open_registration: "Status pendaftaran",
  open_registration_date: "Tanggal buka",
  close_registration_date: "Tanggal tutup",
  quota: "Kuota",
  base_age_date: "Tanggal acuan usia",
  minimum_year_of_birth: "Usia minimal (tahun)",
  minimum_month_of_birth: "Usia minimal (bulan)",
  form_embed: "Google Form",
  spreadsheet_embed: "Spreadsheet",
  apps_script_link: "Apps Script",
  group_chat_link: "Grup WhatsApp",
  socialization: "Sosialisasi",
  registration: "Periode SPMB",
  code: "Kode sesi",
  session_name: "Nama sesi",
  test_date: "Tanggal tes",
  start_time: "Jam mulai",
  end_time: "Jam selesai",
  capacity: "Kapasitas",
  component: "Komponen biaya",
  amount: "Nominal",
  username: "Username",
  password: "Kata sandi",
  old_password: "Kata sandi lama",
  new_password: "Kata sandi baru",
  new_password_confirmation: "Ulangi kata sandi baru",
  role: "Peran",
  is_active: "Status akun",
  whatsapp: "Nomor WhatsApp",
  tanggal_lahir: "Tanggal lahir",
  sesi_id: "Sesi",
};

const TERJEMAHAN: [RegExp, string][] = [
  [/^This field is required\.$/, "wajib diisi."],
  [/^This field may not be (blank|null)\.$/, "tidak boleh kosong."],
  [/^Ensure this field has no more than (\d+) characters\.$/, "maksimal $1 karakter."],
  [/^Ensure this field has at least (\d+) characters\.$/, "minimal $1 karakter."],
  [/^Ensure this value is greater than or equal to (\d+)\.$/, "minimal $1."],
  [/^Ensure this value is less than or equal to (\d+)\.$/, "maksimal $1."],
  [/^Ensure that there are no more than (\d+) digits in total\.$/, "maksimal $1 digit."],
  [/^A valid integer is required\.$/, "harus berupa angka bulat."],
  [/^A valid number is required\.$/, "harus berupa angka."],
  [/^Must be a valid boolean\.$/, "pilihan tidak valid."],
  [/^Enter a valid URL\.$/, "tautan tidak valid."],
  [/^Enter a valid email address\.$/, "alamat email tidak valid."],
  [/already exists\.$/, "sudah dipakai data lain."],
  [/^Datetime has wrong format/, "format waktu salah."],
  [/^Date has wrong format/, "format tanggal salah."],
  [/^Time has wrong format/, "format jam salah."],
  [/is not a valid choice\.$/, "pilihan tidak valid."],
  [/^Upload a valid image/, "file harus berupa gambar."],
  [/^The submitted data was not a file/, "file tidak terbaca."],
  [/^The submitted file is empty\.$/, "file kosong."],
  [/^Invalid pk .* object does not exist\.$/, "data yang dipilih tidak ada di server."],
  [/^Incorrect type\. Expected pk value/, "data yang dipilih tidak valid."],
  [/^Enter a valid .slug./, "hanya boleh huruf, angka, strip, dan garis bawah."],
  [/^Value must be valid JSON\.$/, "format data tidak valid."],
  [/^This password is too short/, "terlalu pendek (minimal 8 karakter)."],
  [/^This password is too common\.$/, "terlalu umum, pilih yang lebih sulit ditebak."],
  [/^This password is entirely numeric\.$/, "tidak boleh hanya angka."],
  [/^The password is too similar/, "terlalu mirip dengan data akun."],
  [/^You do not have permission/, "Akun Anda tidak punya izin untuk aksi ini."],
  [/^Authentication credentials were not provided\.$/, "Silakan masuk ke panel admin dulu."],
  [/^Given token not valid/, "Sesi Anda sudah berakhir. Silakan masuk lagi."],
  [/^No active account found/, "Username atau kata sandi salah, atau akun nonaktif."],
];

function terjemahkan(pesan: string) {
  for (const [pola, ganti] of TERJEMAHAN) {
    const cocok = pesan.match(pola);
    if (cocok) return ganti.replace(/\$(\d)/g, (_, i) => cocok[Number(i)] ?? "");
  }
  return pesan;
}

/** Semua pesan di dalam errors, termasuk yang bersarang, menjadi daftar kalimat. */
function kumpulkan(isi: unknown, kunci?: string): string[] {
  if (isi == null) return [];
  if (typeof isi === "string") {
    const pesan = terjemahkan(isi);
    const label =
      kunci && kunci !== "detail" && kunci !== "non_field_errors"
        ? (LABEL[kunci] ?? kunci)
        : "";
    return [label ? `${label}: ${pesan}` : pesan];
  }
  if (Array.isArray(isi)) return isi.flatMap((x) => kumpulkan(x, kunci));
  if (typeof isi === "object")
    return Object.entries(isi).flatMap(([k, v]) =>
      kumpulkan(v, /^\d+$/.test(k) ? kunci : k),
    );
  return [String(isi)];
}

function pesanServer(kode: number, isi: unknown, denganToken: boolean, metode: string) {
  const data = (isi ?? {}) as { message?: unknown; errors?: unknown; detail?: unknown };
  const rincian = kumpulkan(data.errors ?? null);
  const utama =
    typeof data.message === "string" && data.message !== "Validation failed."
      ? terjemahkan(data.message)
      : typeof data.detail === "string"
        ? terjemahkan(data.detail)
        : "";

  if (kode === 401 || (kode === 403 && !denganToken)) {
    if (!denganToken)
      return metode === "GET"
        ? "Server belum mengizinkan data ini dibuka tanpa login."
        : "Silakan masuk ke panel admin dulu.";
    return utama || "Sesi Anda sudah berakhir. Silakan masuk lagi.";
  }
  if (kode === 403) return utama || "Akun Anda tidak punya izin untuk aksi ini.";
  if (kode === 404) return utama || "Data tidak ditemukan di server.";
  if (kode === 413) return "Ukuran file terlalu besar untuk server.";
  if (kode >= 500)
    return `Server sedang bermasalah (kode ${kode}). Coba lagi nanti atau hubungi tim backend.`;
  const semua = rincian.length > 0 ? rincian : utama ? [utama] : [];
  return semua.length > 0
    ? `Ditolak server. ${semua.slice(0, 6).join(" ")}`
    : `Permintaan ditolak server (kode ${kode}).`;
}

/* ---------- Pemanggil API ---------- */
async function kirim(
  url: string,
  metode: string,
  isian: Isian | FormData | undefined,
  akses: string | null,
) {
  const form = isian instanceof FormData;
  const header: Record<string, string> = { Accept: "application/json" };
  // Untuk FormData, browser mengisi Content-Type beserta pembatasnya sendiri.
  if (isian && !form) header["Content-Type"] = "application/json";
  if (akses) header.Authorization = `Bearer ${akses}`;
  try {
    return await fetch(url, {
      method: metode,
      headers: header,
      cache: "no-store",
      body: form ? isian : isian && JSON.stringify(isian),
    });
  } catch {
    throw new GalatData("Server tidak dapat dihubungi. Periksa koneksi Anda.");
  }
}

export type OpsiPanggil = {
  /** true untuk permintaan yang tidak boleh membawa token, mis. login. */
  tanpaToken?: boolean;
};

export async function panggilApi<H = unknown>(
  jalur: string,
  metode = "GET",
  isian?: Isian | FormData,
  opsi: OpsiPanggil = {},
): Promise<H> {
  if (!API_URL)
    throw new GalatData(
      "Alamat server belum diatur. Isi NEXT_PUBLIC_API_URL di file .env.local.",
    );
  const url = jalur.startsWith("http") ? jalur : API_URL + jalur;
  let akses = opsi.tanpaToken ? null : tokenAkses();
  let jawab = await kirim(url, metode, isian, akses);

  if (jawab.status === 401 && akses) {
    akses = await perbaruiToken(akses);
    if (akses) jawab = await kirim(url, metode, isian, akses);
    // Sesi habis: data umum tetap dicoba sebagai pengunjung biasa.
    else if (metode === "GET") jawab = await kirim(url, metode, isian, null);
    else throw new GalatData("Sesi Anda sudah berakhir. Silakan masuk lagi.", 401);
  }

  const teks = await jawab.text().catch(() => "");
  let isi: unknown = null;
  let json = false;
  try {
    isi = teks ? JSON.parse(teks) : null;
    json = true;
  } catch {
    // Halaman HTML (mis. 404 bawaan Django) berarti alamatnya belum ada.
  }
  if (!jawab.ok) {
    if (jawab.status === 404 && !json)
      throw new GalatData(
        "Fitur ini belum tersedia di server.",
        404,
        true,
      );
    if (jawab.status === 405)
      throw new GalatData("Fitur ini belum tersedia di server.", 405, true);
    throw new GalatData(
      pesanServer(jawab.status, isi, !!akses, metode),
      jawab.status,
    );
  }
  return isi as H;
}

/** Mengambil seluruh daftar, baik tanpa maupun dengan pagination DRF. */
export async function ambilSemua(jalur: string, maks = Infinity): Promise<Isian[]> {
  type Halaman = { results: Isian[]; next: string | null };
  const semua: Isian[] = [];
  let tuju: string | null = jalur;
  while (tuju && semua.length < maks) {
    const isi: Isian[] | Halaman = await panggilApi(tuju);
    if (Array.isArray(isi)) return isi;
    semua.push(...(isi?.results ?? []));
    tuju = isi?.next ?? null;
  }
  return semua;
}

const fotoBaru = (v: unknown): v is string =>
  typeof v === "string" && v.startsWith("data:image/");

/** Foto baru (data URL) dikirim sebagai file, selain itu semuanya JSON. */
export async function siapkanIsian(isian: Isian): Promise<Isian | FormData> {
  if (!Object.values(isian).some(fotoBaru)) return isian;
  const form = new FormData();
  for (const [k, v] of Object.entries(isian)) {
    if (v === undefined) continue;
    if (fotoBaru(v)) {
      const blob = await (await fetch(v)).blob();
      form.append(k, blob, `foto.${blob.type.split("/")[1]}`);
    } else if (v !== null && typeof v === "object") {
      form.append(k, JSON.stringify(v));
    } else {
      form.append(k, v === null ? "" : String(v));
    }
  }
  return form;
}

/** Daftar dari endpoint DRF, baik yang memakai pagination maupun tidak. */
export type Peta<T> = {
  jalur: string; // diawali dan diakhiri "/", mis. "/contents/"
  saring?: string; // query saat mengambil daftar, mis. "?type=berita"
  /** Penyaring tambahan di browser, bila server mengabaikan query `saring`. */
  pilih?: (d: Isian) => boolean;
  siapkan?: () => Promise<void>; // dijalankan sebelum membaca dan menulis
  dari: (d: Isian) => T;
  ke: (item: T, baru: boolean) => Isian | Promise<Isian>;
};

/** Sumber data REST bergaya DRF: GET/POST /x/ dan PATCH/DELETE /x/{id}/. */
export function sumberApi<T extends { id: string }>(p: Peta<T>): Sumber<T> {
  return {
    async daftar() {
      await p.siapkan?.();
      const semua = await ambilSemua(p.jalur + (p.saring ?? ""));
      return (p.pilih ? semua.filter(p.pilih) : semua).map(p.dari);
    },
    async simpan(item, baru) {
      await p.siapkan?.();
      const isian = await siapkanIsian(await p.ke(item, baru));
      return p.dari(
        baru
          ? await panggilApi<Isian>(p.jalur, "POST", isian)
          : await panggilApi<Isian>(`${p.jalur}${item.id}/`, "PATCH", isian),
      );
    },
    async hapus(id) {
      await panggilApi(`${p.jalur}${id}/`, "DELETE");
    },
  };
}
