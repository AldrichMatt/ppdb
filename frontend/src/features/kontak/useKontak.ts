"use client";

import { sekolah } from "@/data/sekolah";
import { normalWa } from "@/lib/format";
import { useProfil } from "@/services/konten";

const LABEL_SOSIAL: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
};

/** "https://www.instagram.com/akun/" menjadi "@akun". */
function namaAkun(kunci: string, url: string) {
  try {
    const bagian = new URL(url).pathname.split("/").filter(Boolean);
    const akhir = decodeURIComponent(bagian.at(-1) ?? "");
    if (!akhir) return "";
    if (akhir.startsWith("@")) return akhir;
    return kunci === "instagram" || kunci === "tiktok" ? `@${akhir}` : "";
  } catch {
    return "";
  }
}

/** Hanya peta dari Google Maps yang boleh dipasang di halaman. */
const mapsAman = (url: string) =>
  /^https:\/\/(www\.)?google\.[a-z.]+\/maps[/?]/.test(url) ||
  /^https:\/\/maps\.google\.[a-z.]+\//.test(url);

/**
 * Kontak sekolah dari Profil sekolah di server. Selama dimuat, atau bila profil
 * belum bisa dibuka, dipakai kontak resmi bawaan (data/sekolah.ts).
 */
export function useKontak() {
  const { profil } = useProfil();
  if (!profil) return { ...sekolah, dariServer: false };

  const alamat = profil.alamat || sekolah.alamat;
  const sosial = Object.entries(profil.sosial)
    .filter(([, url]) => /^https?:\/\//.test(url))
    .map(([kunci, url]) => ({
      nama: LABEL_SOSIAL[kunci] ?? kunci,
      akun: namaAkun(kunci, url),
      url,
    }));
  const wa = normalWa(profil.telepon);

  return {
    ...sekolah,
    nama: profil.namaSekolah || sekolah.nama,
    alamat,
    maps: profil.alamat
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${profil.namaSekolah || sekolah.nama} ${alamat}`,
        )}`
      : sekolah.maps,
    mapsEmbed: mapsAman(profil.mapsEmbed) ? profil.mapsEmbed : sekolah.mapsEmbed,
    waHumas: profil.telepon || sekolah.waHumas,
    waHumasLink: wa.length >= 10 ? `https://wa.me/${wa}` : sekolah.waHumasLink,
    sosial: sosial.length ? sosial : sekolah.sosial,
    dariServer: true,
  };
}
