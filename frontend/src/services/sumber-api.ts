import { GalatData, type Sumber } from "./tipe";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(
  /\/+$/,
  "",
);

export type Isian = Record<string, unknown>;

const bacaCookie = (nama: string) =>
  document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${nama}=`))
    ?.slice(nama.length + 1);

/** {"title": ["wajib diisi"]} atau {"detail": "…"} dari Django menjadi satu kalimat. */
function pesanServer(status: number, isi: unknown) {
  if (status === 401 || status === 403)
    return "Anda belum masuk atau tidak punya akses. Silakan masuk lagi.";
  if (status === 404) return "Data tidak ditemukan di server.";
  if (status >= 500) return "Server sedang bermasalah. Coba lagi nanti.";
  if (isi && typeof isi === "object") {
    const teks = Object.entries(isi)
      .map(([k, v]) => {
        const pesan = Array.isArray(v) ? v.join(" ") : String(v);
        return k === "detail" || k === "non_field_errors"
          ? pesan
          : `${k}: ${pesan}`;
      })
      .join(" ");
    if (teks) return `Ditolak server. ${teks}`;
  }
  return "Permintaan ditolak server.";
}

export async function panggilApi<H = unknown>(
  jalur: string,
  metode = "GET",
  isian?: Isian | FormData,
): Promise<H> {
  const form = isian instanceof FormData;
  const header: Record<string, string> = { Accept: "application/json" };
  // Untuk FormData, browser mengisi Content-Type beserta pembatasnya sendiri.
  if (isian && !form) header["Content-Type"] = "application/json";
  const csrf = metode !== "GET" && bacaCookie("csrftoken");
  if (csrf) header["X-CSRFToken"] = csrf;

  let jawab: Response;
  try {
    jawab = await fetch(jalur.startsWith("http") ? jalur : API_URL + jalur, {
      method: metode,
      headers: header,
      credentials: "include",
      cache: "no-store",
      body: form ? isian : isian && JSON.stringify(isian),
    });
  } catch {
    throw new GalatData("Server tidak dapat dihubungi. Periksa koneksi Anda.");
  }
  const isi = await jawab.json().catch(() => null);
  if (!jawab.ok) throw new GalatData(pesanServer(jawab.status, isi));
  return isi as H;
}

/** Mengambil seluruh daftar, baik tanpa maupun dengan pagination DRF. */
export async function ambilSemua(jalur: string): Promise<Isian[]> {
  type Halaman = { results: Isian[]; next: string | null };
  const semua: Isian[] = [];
  let tuju: string | null = jalur;
  while (tuju) {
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

export type Peta<T> = {
  jalur: string; // diawali dan diakhiri "/", mis. "/contents/"
  saring?: string; // query saat mengambil daftar, mis. "?type=berita"
  siapkan?: () => Promise<void>; // dijalankan sebelum membaca dan menulis
  dari: (d: Isian) => T;
  ke: (item: T, baru: boolean) => Isian;
};

/** Sumber data REST bergaya DRF: GET/POST /x/ dan PATCH/DELETE /x/{id}/. */
export function sumberApi<T extends { id: string }>(p: Peta<T>): Sumber<T> {
  return {
    async daftar() {
      await p.siapkan?.();
      return (await ambilSemua(p.jalur + (p.saring ?? ""))).map(p.dari);
    },
    async simpan(item, baru) {
      await p.siapkan?.();
      const isian = await siapkanIsian(p.ke(item, baru));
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
