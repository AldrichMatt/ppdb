import { GalatData, type PosisiFoto } from "./tipe";

export const MAKS_MB = 5;
export const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];

export const POSISI_AWAL: PosisiFoto = { zoom: 1, x: 0, y: 0, putar: 0 };

const SISI_ASLI = 1600; // piksel, sisi terpanjang foto sebelum dipotong
const LEBAR_HASIL = 1200;
const MUTU = 0.82;

export function muatGambar(src: string): Promise<HTMLImageElement> {
  return new Promise((selesai, gagal) => {
    const img = new Image();
    // Foto dari server perlu header CORS supaya boleh digambar ulang di canvas.
    if (src.startsWith("http")) img.crossOrigin = "anonymous";
    img.onload = () => selesai(img);
    img.onerror = () =>
      gagal(
        new GalatData(
          src.startsWith("http")
            ? "Foto di server tidak bisa diatur ulang. Unggah fotonya lagi."
            : "Foto tidak bisa dibuka. File mungkin rusak.",
        ),
      );
    img.src = src;
  });
}

function kanvas(lebar: number, tinggi: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(lebar));
  c.height = Math.max(1, Math.round(tinggi));
  const ctx = c.getContext("2d");
  if (!ctx) throw new GalatData("Browser ini tidak bisa mengolah foto.");
  // Latar putih untuk PNG transparan.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  return { c, ctx };
}

function keDataUrl(c: HTMLCanvasElement) {
  const webp = c.toDataURL("image/webp", MUTU);
  // Browser tanpa WebP mengembalikan PNG yang besar, jadi pakai JPEG.
  return webp.startsWith("data:image/webp")
    ? webp
    : c.toDataURL("image/jpeg", MUTU);
}

/** Memeriksa file lalu mengecilkannya. Hasilnya data URL. */
export async function bacaFoto(file: File): Promise<string> {
  if (!TIPE_FOTO.includes(file.type) || file.size > MAKS_MB * 1024 * 1024)
    throw new GalatData(
      `Pilih foto JPG, PNG, atau WebP maksimal ${MAKS_MB} MB.`,
    );
  const url = URL.createObjectURL(file);
  try {
    const img = await muatGambar(url);
    const skala = Math.min(
      1,
      SISI_ASLI / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const { c, ctx } = kanvas(
      img.naturalWidth * skala,
      img.naturalHeight * skala,
    );
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return keDataUrl(c);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Ukuran foto di dalam bingkai, dalam persen bingkai, saat zoom 100%: foto
 * selalu menutupi bingkai penuh walau diputar.
 */
export function ukuranFoto(rasioFoto: number, rasio: number, putar: number) {
  const tegak = putar % 180 === 0;
  const r = tegak ? rasioFoto : 1 / rasioFoto;
  return {
    tegak,
    lebar: 100 * Math.max(1, r / rasio),
    tinggi: 100 * Math.max(1, rasio / r),
  };
}

/** Membatasi geseran supaya bingkai tidak pernah kosong. */
export function rapikanPosisi(
  p: PosisiFoto,
  rasioFoto: number,
  rasio: number,
): PosisiFoto {
  const u = ukuranFoto(rasioFoto, rasio, p.putar);
  const batas = (persen: number) => Math.max(0, (persen * p.zoom - 100) / 2);
  const jepit = (n: number, b: number) => Math.max(-b, Math.min(b, n)) || 0;
  return { ...p, x: jepit(p.x, batas(u.lebar)), y: jepit(p.y, batas(u.tinggi)) };
}

/** Memotong foto sesuai posisi, zoom, dan putaran. Hasilnya data URL. */
export async function potongFoto(src: string, p: PosisiFoto, rasio: number) {
  const img = await muatGambar(src);
  const rasioFoto = img.naturalWidth / img.naturalHeight;
  const u = ukuranFoto(rasioFoto, rasio, p.putar);
  const { c, ctx } = kanvas(LEBAR_HASIL, LEBAR_HASIL / rasio);
  const lebar = (u.lebar / 100) * c.width * p.zoom;
  const tinggi = (u.tinggi / 100) * c.height * p.zoom;
  const [w, h] = u.tegak ? [lebar, tinggi] : [tinggi, lebar];
  ctx.translate(
    c.width * (0.5 + p.x / 100),
    c.height * (0.5 + p.y / 100),
  );
  ctx.rotate((p.putar * Math.PI) / 180);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  try {
    return keDataUrl(c);
  } catch {
    throw new GalatData(
      "Foto di server tidak bisa diatur ulang. Unggah fotonya lagi.",
    );
  }
}
