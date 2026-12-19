"use client";

import { useState, type FormEvent } from "react";
import Muat from "@/components/Muat";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useAksi } from "@/components/ui/useAksi";
import { simpanProfil, useProfil } from "@/services/konten";
import type { FotoKonten, ProfilSekolah } from "@/services/tipe";
import UnggahFoto from "./UnggahFoto";

export const SOSIAL = [
  { kunci: "instagram", label: "Instagram" },
  { kunci: "tiktok", label: "TikTok" },
  { kunci: "youtube", label: "YouTube" },
  { kunci: "facebook", label: "Facebook" },
] as const;

const KOSONG: ProfilSekolah = {
  id: "",
  namaSekolah: "",
  kepalaSekolah: "",
  fotoKepala: null,
  sambutan: "",
  sejarah: "",
  visi: "",
  misi: [],
  alamat: "",
  telepon: "",
  email: "",
  mapsEmbed: "",
  sosial: {},
};

// Aturan di bawah mengikuti validasi backend (school_profile/serializers.py).
type Kolom = {
  nama: keyof ProfilSekolah;
  label: string;
  min?: number;
  maks?: number;
  baris?: number;
  wajib?: boolean;
  petunjuk?: string;
  tipe?: string;
};

const IDENTITAS: Kolom[] = [
  { nama: "namaSekolah", label: "Nama sekolah", min: 3, maks: 100, wajib: true },
  { nama: "kepalaSekolah", label: "Nama kepala sekolah", min: 3, maks: 100, wajib: true },
];

const KONTAK: Kolom[] = [
  { nama: "alamat", label: "Alamat", min: 10, maks: 500, baris: 3, wajib: true },
  {
    nama: "telepon",
    label: "Nomor telepon / WhatsApp",
    min: 10,
    maks: 20,
    wajib: true,
    tipe: "tel",
    petunjuk: "Dipakai untuk tombol WhatsApp di website, mis. 0822-4048-3342.",
  },
  { nama: "email", label: "Email sekolah", maks: 254, tipe: "email" },
  {
    nama: "mapsEmbed",
    label: "Alamat Google Maps (embed)",
    maks: 200,
    tipe: "url",
    petunjuk:
      "Dari Google Maps: Bagikan → Sematkan peta, salin alamat di dalam src=\"…\". Maksimal 200 karakter.",
  },
];

const TEKS: Kolom[] = [
  { nama: "sambutan", label: "Sambutan kepala sekolah", min: 10, baris: 6, wajib: true },
  { nama: "sejarah", label: "Sejarah singkat", min: 10, baris: 6, wajib: true },
  { nama: "visi", label: "Visi", min: 10, baris: 3, wajib: true },
];

const pola = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/\S+\.\S+$/i,
};

export default function FormProfil() {
  const { profil, memuat, galat, cobaLagi } = useProfil();
  return (
    <Muat
      data={[profil ?? KOSONG]}
      memuat={memuat}
      galat={galat}
      cobaLagi={cobaLagi}
      kosong=""
      className="min-w-0 flex-1"
    >
      {([p]) => <IsiForm key={`${p.id}-${profil ? "ada" : "baru"}`} awal={p} />}
    </Muat>
  );
}

function IsiForm({ awal }: { awal: ProfilSekolah }) {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const [foto, setFoto] = useState<FotoKonten | null>(awal.fotoKepala);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const baru = !awal.id;

  const lupakan = (k: string) =>
    galat[k] &&
    setGalat((g) => Object.fromEntries(Object.entries(g).filter(([x]) => x !== k)));

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const teks = (k: string) => String(data.get(k) ?? "").trim();
    const salah: Record<string, string> = {};

    for (const k of [...IDENTITAS, ...KONTAK, ...TEKS]) {
      const v = teks(k.nama);
      if (k.wajib && !v) salah[k.nama] = `${k.label} wajib diisi.`;
      else if (v && k.min && v.length < k.min)
        salah[k.nama] = `${k.label} minimal ${k.min} karakter.`;
      else if (v && k.tipe === "email" && !pola.email.test(v))
        salah[k.nama] = "Isi alamat email yang benar.";
      else if (v && k.tipe === "url" && !pola.url.test(v))
        salah[k.nama] = "Isi alamat lengkap yang diawali https://.";
    }
    const misi = teks("misi")
      .split("\n")
      .map((m) => m.trim())
      .filter(Boolean);
    if (!misi.length) salah.misi = "Misi wajib diisi, satu poin per baris.";
    else if (misi.join(" ").length < 10) salah.misi = "Misi minimal 10 karakter.";

    const sosial: Record<string, string> = {};
    for (const s of SOSIAL) {
      const v = teks(`sosial-${s.kunci}`);
      if (!v) continue;
      if (!pola.url.test(v))
        salah[`sosial-${s.kunci}`] = "Isi alamat lengkap yang diawali https://.";
      sosial[s.kunci] = v;
    }

    setGalat(salah);
    const pertama = Object.keys(salah)[0];
    if (pertama) {
      form.querySelector<HTMLElement>(`#profil-${pertama}`)?.focus();
      return;
    }

    const profil: ProfilSekolah = {
      ...awal,
      namaSekolah: teks("namaSekolah"),
      kepalaSekolah: teks("kepalaSekolah"),
      fotoKepala: foto,
      sambutan: teks("sambutan").replace(/\r\n/g, "\n"),
      sejarah: teks("sejarah").replace(/\r\n/g, "\n"),
      visi: teks("visi").replace(/\r\n/g, "\n"),
      misi,
      alamat: teks("alamat").replace(/\r\n/g, "\n"),
      telepon: teks("telepon"),
      email: teks("email"),
      mapsEmbed: teks("mapsEmbed"),
      // Akun selain empat di atas (bila ada di server) tetap dipertahankan.
      sosial: {
        ...Object.fromEntries(
          Object.entries(awal.sosial).filter(
            ([k]) => !SOSIAL.some((s) => s.kunci === k),
          ),
        ),
        ...sosial,
      },
    };
    const berhasil = await jalankan(() => simpanProfil(profil));
    if (berhasil) toast(baru ? "Profil sekolah disimpan." : "Perubahan disimpan.");
  }

  const kolom = (k: Kolom) => {
    const id = `profil-${k.nama}`;
    const nilai = String(awal[k.nama] ?? "");
    const umum = {
      id,
      name: k.nama,
      defaultValue: nilai,
      maxLength: k.maks,
      galat: !!galat[k.nama],
      onChange: () => lupakan(k.nama),
    };
    return (
      <Field
        key={k.nama}
        id={id}
        label={k.label + (k.wajib ? "" : " (opsional)")}
        petunjuk={k.petunjuk}
        galat={galat[k.nama]}
      >
        {k.baris ? (
          <Textarea {...umum} rows={k.baris} />
        ) : (
          <Input {...umum} type={k.tipe ?? "text"} autoComplete="off" />
        )}
      </Field>
    );
  };

  return (
    <form
      noValidate
      onSubmit={kirim}
      className="flex min-w-0 flex-1 flex-col gap-5 rounded-2xl border border-line bg-white p-5"
    >
      <div>
        <h2 className="text-[17px] text-brand-dark">Profil sekolah</h2>
        <p className="mt-1 text-sm text-muted">
          {baru
            ? "Profil sekolah belum ada di server. Lengkapi lalu simpan untuk pertama kali."
            : "Tampil di halaman Beranda, Profil, dan Kontak."}
        </p>
      </div>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">
          Identitas
        </legend>
        {IDENTITAS.map(kolom)}
      </fieldset>

      <UnggahFoto
        label="Foto kepala sekolah"
        rasio={4 / 5}
        placeholder="[Foto kepala sekolah]"
        foto={foto}
        onUbah={setFoto}
      />

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">
          Sambutan, sejarah, visi, dan misi
        </legend>
        {TEKS.map(kolom)}
        <Field
          id="profil-misi"
          label="Misi"
          petunjuk="Satu poin misi per baris."
          galat={galat.misi}
        >
          <Textarea
            id="profil-misi"
            name="misi"
            rows={6}
            defaultValue={awal.misi.join("\n")}
            galat={!!galat.misi}
            onChange={() => lupakan("misi")}
          />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">
          Kontak
        </legend>
        {KONTAK.map(kolom)}
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">
          Media sosial (opsional)
        </legend>
        {SOSIAL.map((s) => {
          const id = `profil-sosial-${s.kunci}`;
          return (
            <Field
              key={s.kunci}
              id={id}
              label={s.label}
              galat={galat[`sosial-${s.kunci}`]}
            >
              <Input
                id={id}
                name={`sosial-${s.kunci}`}
                type="url"
                placeholder="https://"
                defaultValue={awal.sosial[s.kunci] ?? ""}
                galat={!!galat[`sosial-${s.kunci}`]}
                onChange={() => lupakan(`sosial-${s.kunci}`)}
              />
            </Field>
          );
        })}
      </fieldset>

      <div className="flex justify-end border-t border-line-soft pt-4">
        <Button type="submit" disabled={sibuk}>
          {sibuk ? "Menyimpan…" : "Simpan profil"}
        </Button>
      </div>
    </form>
  );
}
