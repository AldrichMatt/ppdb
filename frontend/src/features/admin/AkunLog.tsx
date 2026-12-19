"use client";

import { useState, type FormEvent } from "react";
import { AdminJudul, Panel, Td, Th } from "@/components/AdminUi";
import Muat from "@/components/Muat";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useAksi } from "@/components/ui/useAksi";
import { waktuPendek } from "@/lib/format";
import { koleksiAkun, koleksiLog } from "@/services/data";
import { useKoleksi } from "@/services/koleksi";
import { ubahSandi, useSesi } from "@/services/sesi";
import { GalatData, type Akun, type Peran } from "@/services/tipe";

const tabs = [
  { kunci: "akun", label: "Akun admin" },
  { kunci: "log", label: "Log aktivitas" },
  { kunci: "sandi", label: "Ubah kata sandi" },
];

const LABEL_PERAN: Record<Peran, string> = { admin: "Admin", utama: "Utama" };

export default function AkunLog({ tabAwal }: { tabAwal: string }) {
  const [tab, setTab] = useState(tabAwal);
  return (
    <>
      <AdminJudul atas="Sistem" judul="Akun & log aktivitas" />
      <Tabs
        id="akun-log"
        label="Bagian"
        variant="garis"
        tabs={tabs}
        aktif={tab}
        onPilih={setTab}
      />
      <TabPanel id="akun-log" aktif={tab}>
        {tab === "akun" && <DaftarAkun />}
        {tab === "log" && <DaftarLog />}
        {tab === "sandi" && <UbahSandi />}
      </TabPanel>
    </>
  );
}

/* ---------- Aturan kata sandi (mengikuti validasi backend) ---------- */
const MIN_SANDI = 8;
const ATURAN_SANDI = `Minimal ${MIN_SANDI} karakter, ada huruf kapital, angka, dan simbol.`;

function cekSandi(sandi: string) {
  if (sandi.length < MIN_SANDI) return `Minimal ${MIN_SANDI} karakter.`;
  if (!/[A-Z]/.test(sandi)) return "Harus ada huruf kapital.";
  if (!/[a-z]/i.test(sandi)) return "Harus ada huruf.";
  if (!/\d/.test(sandi)) return "Harus ada angka.";
  if (!/[^A-Za-z0-9\s]/.test(sandi)) return "Harus ada simbol, mis. ! @ # -.";
  if (/^\d+$/.test(sandi)) return "Tidak boleh angka semua.";
  return "";
}

/* ---------- Akun admin ---------- */
type IsianAkun = {
  nama: string;
  username: string;
  email: string;
  sandi: string;
};

function DaftarAkun() {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const { pengguna } = useSesi();
  const { data, memuat, galat } = useKoleksi(koleksiAkun);
  // null: form tertutup, "baru": tambah akun, selain itu: id yang diubah
  const [form, setForm] = useState<string | null>(null);
  const akun = data.toSorted((a, b) => a.nama.localeCompare(b.nama, "id"));
  const diubah = akun.find((a) => a.id === form);
  const saya = (a: Akun) => a.id === pengguna?.id;

  async function simpan(isian: IsianAkun) {
    const berhasil = await jalankan(() =>
      koleksiAkun.simpan(
        diubah
          ? { ...diubah, ...isian }
          : {
              id: "",
              ...isian,
              // Hanya peran "admin" yang bisa membuka panel di backend saat ini.
              peran: "admin",
              aktif: true,
              terakhirLogin: null,
            },
        !diubah,
      ),
    );
    if (!berhasil) return;
    setForm(null);
    toast(diubah ? "Akun diperbarui." : "Akun ditambahkan.");
  }

  async function gantiAktif(a: Akun) {
    const berhasil = await jalankan(async () => {
      const hasil = await koleksiAkun.simpan({ ...a, aktif: !a.aktif, sandi: "" });
      if (hasil.aktif === a.aktif)
        throw new GalatData("Server belum mengizinkan mengubah status akun.");
    });
    if (berhasil)
      toast(`Akun ${a.nama} ${a.aktif ? "dinonaktifkan" : "diaktifkan"}.`);
  }

  return (
    <Panel className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[17px] text-brand-dark">Akun admin</h2>
        <Button onClick={() => setForm("baru")}>+ Tambah akun</Button>
      </div>

      {form && (
        <FormAkun
          key={form}
          akun={diubah}
          lain={akun.filter((a) => a !== diubah)}
          sibuk={sibuk}
          onSimpan={simpan}
          onBatal={() => setForm(null)}
        />
      )}

      <Muat
        data={akun}
        memuat={memuat}
        galat={galat}
        cobaLagi={koleksiAkun.cobaLagi}
        kosong="Belum ada akun."
        className="relative overflow-x-auto"
      >
        {(isi) => (
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr>
                <Th>Nama</Th>
                <Th>Username</Th>
                <Th>Peran</Th>
                <Th>Terakhir login</Th>
                <Th>Status</Th>
                <Th>
                  <span className="sr-only">Aksi</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {isi.map((a) => (
                <tr key={a.id}>
                  <Td className="font-semibold">
                    <span className="block">
                      {a.nama}
                      {saya(a) && (
                        <span className="ml-1 text-xs font-normal text-muted">
                          (Anda)
                        </span>
                      )}
                    </span>
                    <span className="block text-[13px] font-normal wrap-anywhere text-muted">
                      {a.email}
                    </span>
                  </Td>
                  <Td>{a.username}</Td>
                  <Td>{LABEL_PERAN[a.peran]}</Td>
                  <Td className="whitespace-nowrap text-muted">
                    {a.terakhirLogin ? waktuPendek(a.terakhirLogin) : "Belum pernah"}
                  </Td>
                  <Td>
                    <StatusBadge label={a.aktif ? "Aktif" : "Nonaktif"} />
                  </Td>
                  <Td className="whitespace-nowrap">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setForm(a.id)}
                      >
                        Ubah
                      </Button>
                      {!saya(a) && (
                        <Button
                          variant={a.aktif ? "danger" : "outline"}
                          size="sm"
                          disabled={sibuk}
                          onClick={() => gantiAktif(a)}
                        >
                          {a.aktif ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Muat>
    </Panel>
  );
}

function FormAkun({
  akun,
  lain,
  sibuk,
  onSimpan,
  onBatal,
}: {
  akun?: Akun;
  lain: Akun[];
  sibuk: boolean;
  onSimpan: (isian: IsianAkun) => void;
  onBatal: () => void;
}) {
  const [galat, setGalat] = useState<Partial<Record<keyof IsianAkun, string>>>(
    {},
  );

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const teks = (k: string) => String(data.get(k) ?? "").trim();
    const isian: IsianAkun = {
      nama: teks("nama").replace(/\s+/g, " "),
      username: teks("username"),
      email: teks("email"),
      sandi: String(data.get("sandi") ?? ""),
    };
    const sama = (k: "username" | "email") =>
      lain.some((a) => a[k].toLowerCase() === isian[k].toLowerCase());

    const salah: typeof galat = {};
    if (isian.nama.length < 3) salah.nama = "Nama minimal 3 huruf.";
    else if (!/^[\p{L} ]+$/u.test(isian.nama))
      salah.nama = "Nama hanya boleh berisi huruf dan spasi.";
    if (isian.username.length < 3) salah.username = "Username minimal 3 karakter.";
    else if (!/^[\w.@+-]+$/.test(isian.username))
      salah.username = "Pakai huruf, angka, atau tanda . @ + - _ tanpa spasi.";
    else if (sama("username")) salah.username = "Username sudah dipakai akun lain.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(isian.email))
      salah.email = "Isi alamat email yang benar.";
    else if (sama("email")) salah.email = "Email sudah dipakai akun lain.";
    if (!akun || isian.sandi) {
      const s = cekSandi(isian.sandi);
      if (s) salah.sandi = s;
    }
    setGalat(salah);
    const pertama = Object.keys(salah)[0];
    if (pertama) form.querySelector<HTMLElement>(`#akun-${pertama}`)?.focus();
    else onSimpan(isian);
  }

  return (
    <form
      noValidate
      onSubmit={kirim}
      className="flex animate-muncul flex-col gap-3.5 rounded-xl bg-mist p-4"
    >
      <h3 className="text-[15px] text-brand-dark">
        {akun ? `Ubah akun ${akun.nama}` : "Tambah akun admin"}
      </h3>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field id="akun-nama" label="Nama lengkap" galat={galat.nama}>
          <Input
            id="akun-nama"
            name="nama"
            maxLength={100}
            defaultValue={akun?.nama}
            galat={!!galat.nama}
          />
        </Field>
        <Field id="akun-username" label="Username" galat={galat.username}>
          <Input
            id="akun-username"
            name="username"
            autoComplete="off"
            maxLength={50}
            defaultValue={akun?.username}
            galat={!!galat.username}
          />
        </Field>
        <Field id="akun-email" label="Email" galat={galat.email}>
          <Input
            id="akun-email"
            name="email"
            type="email"
            autoComplete="off"
            maxLength={254}
            defaultValue={akun?.email}
            galat={!!galat.email}
          />
        </Field>
        <Field
          id="akun-sandi"
          label={akun ? "Kata sandi baru (opsional)" : "Kata sandi awal"}
          petunjuk={
            akun
              ? `Isi hanya bila ingin mengganti. ${ATURAN_SANDI}`
              : `${ATURAN_SANDI} Sampaikan langsung ke pemilik akun.`
          }
          galat={galat.sandi}
        >
          <Input
            id="akun-sandi"
            name="sandi"
            type="password"
            autoComplete="new-password"
            galat={!!galat.sandi}
          />
        </Field>
      </div>
      <div className="flex gap-2.5">
        <Button type="submit" size="sm" disabled={sibuk}>
          {sibuk ? "Menyimpan…" : "Simpan"}
        </Button>
        <Button variant="outline" size="sm" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </form>
  );
}

/* ---------- Log aktivitas ---------- */
function DaftarLog() {
  const { data, memuat, galat } = useKoleksi(koleksiLog);
  const { data: akun } = useKoleksi(koleksiAkun);
  const log = data.toSorted((a, b) => b.waktu.localeCompare(a.waktu));
  const nama = (id: string) =>
    id ? (akun.find((a) => a.id === id)?.nama ?? `Akun #${id}`) : "Sistem";

  return (
    <Panel className="flex flex-col gap-3.5">
      <div>
        <h2 className="text-[17px] text-brand-dark">Log aktivitas</h2>
        <p className="mt-0.5 text-[13px] text-muted">
          Dicatat otomatis oleh server. Hanya dapat dilihat, tidak dapat diubah
          atau dihapus.
        </p>
      </div>
      <Muat
        data={log}
        memuat={memuat}
        galat={galat}
        cobaLagi={koleksiLog.cobaLagi}
        kosong="Belum ada aktivitas yang tercatat."
        className="relative overflow-x-auto"
      >
        {(isi) => (
          <table className="w-full min-w-[660px] border-collapse text-sm">
            <thead>
              <tr>
                <Th>Waktu</Th>
                <Th>Admin</Th>
                <Th>Jenis aksi</Th>
                <Th>Data</Th>
                <Th>Rincian</Th>
              </tr>
            </thead>
            <tbody>
              {isi.map((l) => (
                <tr key={l.id}>
                  <Td className="whitespace-nowrap text-muted">
                    {waktuPendek(l.waktu)}
                  </Td>
                  <Td className="font-semibold whitespace-nowrap">
                    {nama(l.idAdmin)}
                  </Td>
                  <Td className="whitespace-nowrap">{l.aksi}</Td>
                  <Td className="whitespace-nowrap text-muted">{l.objek}</Td>
                  <Td className="wrap-anywhere text-muted">{l.rincian}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Muat>
    </Panel>
  );
}

/* ---------- Ubah kata sandi ---------- */
function UbahSandi() {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const [galat, setGalat] = useState<Record<string, string>>({});

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const [lama, baru, ulang] = ["lama", "baru", "ulang"].map((k) =>
      String(data.get(k) ?? ""),
    );
    const salah: Record<string, string> = {};
    if (!lama) salah.lama = "Kata sandi lama wajib diisi.";
    const s = cekSandi(baru);
    if (s) salah.baru = s;
    else if (baru === lama)
      salah.baru = "Kata sandi baru harus berbeda dari yang lama.";
    if (ulang !== baru) salah.ulang = "Kata sandi tidak sama.";
    setGalat(salah);
    const pertama = Object.keys(salah)[0];
    if (pertama) {
      form.querySelector<HTMLElement>(`#sandi-${pertama}`)?.focus();
      return;
    }
    const berhasil = await jalankan(() => ubahSandi(lama, baru, ulang));
    if (!berhasil) return;
    form.reset();
    toast("Kata sandi berhasil diubah.");
  }

  return (
    <Panel className="max-w-xl">
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <h2 className="text-[17px] text-brand-dark">Ubah kata sandi</h2>
        <Field id="sandi-lama" label="Kata sandi lama" galat={galat.lama}>
          <Input
            id="sandi-lama"
            name="lama"
            type="password"
            autoComplete="current-password"
            galat={!!galat.lama}
          />
        </Field>
        <Field
          id="sandi-baru"
          label="Kata sandi baru"
          petunjuk={ATURAN_SANDI}
          galat={galat.baru}
        >
          <Input
            id="sandi-baru"
            name="baru"
            type="password"
            autoComplete="new-password"
            galat={!!galat.baru}
          />
        </Field>
        <Field
          id="sandi-ulang"
          label="Ulangi kata sandi baru"
          galat={galat.ulang}
        >
          <Input
            id="sandi-ulang"
            name="ulang"
            type="password"
            autoComplete="new-password"
            galat={!!galat.ulang}
          />
        </Field>
        <div>
          <Button type="submit" disabled={sibuk}>
            {sibuk ? "Menyimpan…" : "Simpan kata sandi"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
