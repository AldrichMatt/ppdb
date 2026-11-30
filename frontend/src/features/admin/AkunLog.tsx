"use client";

import { useState, type FormEvent } from "react";
import { AdminJudul, Panel, Td, Th } from "@/components/AdminUi";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useAksi } from "@/components/ui/useAksi";
import { waktuPendek } from "@/lib/format";
import { modeScreenshot } from "@/lib/mode";
import { catatLog, idBaru, koleksiAkun, koleksiLog } from "@/services/data";
import { useKoleksi } from "@/services/koleksi";
import type { Akun } from "@/services/tipe";

const tabs = [
  { kunci: "akun", label: "Akun admin" },
  { kunci: "log", label: "Log aktivitas" },
  { kunci: "sandi", label: "Ubah kata sandi" },
];

// Kata sandi sengaja tidak disimpan di browser.
const CATATAN = "Kata sandi belum disimpan karena menunggu backend.";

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

/* ---------- Akun admin ---------- */
function DaftarAkun() {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const { data: akun } = useKoleksi(koleksiAkun);
  // null: form tertutup, "baru": tambah akun, selain itu: id yang diubah
  const [form, setForm] = useState<string | null>(null);
  const diubah = akun.find((a) => a.id === form);

  async function simpan(nama: string, username: string) {
    const berhasil = await jalankan(async () => {
      await koleksiAkun.simpan(
        diubah
          ? { ...diubah, nama, username }
          : {
              id: idBaru(),
              nama,
              username,
              terakhirLogin: "belum pernah",
              aktif: true,
            },
        !diubah,
      );
      await catatLog(
        diubah ? "Ubah akun" : "Tambah akun",
        `${nama} (${username})`,
      );
    });
    if (!berhasil) return;
    setForm(null);
    toast(diubah ? "Akun diperbarui." : "Akun ditambahkan.");
  }

  async function gantiAktif(a: Akun) {
    const berhasil = await jalankan(async () => {
      await koleksiAkun.simpan({ ...a, aktif: !a.aktif });
      await catatLog(
        a.aktif ? "Nonaktifkan akun" : "Aktifkan akun",
        `${a.nama} (${a.username})`,
      );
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
          terpakai={akun.filter((a) => a !== diubah).map((a) =>
            a.username.toLowerCase(),
          )}
          sibuk={sibuk}
          onSimpan={simpan}
          onBatal={() => setForm(null)}
        />
      )}

      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-sm">
          <thead>
            <tr>
              <Th>Nama</Th>
              <Th>Username</Th>
              <Th>Terakhir login</Th>
              <Th>Status</Th>
              <Th>
                <span className="sr-only">Aksi</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {akun.map((a) => (
              <tr key={a.id}>
                <Td className="font-semibold whitespace-nowrap">
                  {a.nama}
                  {a.utama && (
                    <>
                      <span className="ml-2 rounded-full bg-info-soft px-2 py-0.5 text-[11px] font-bold text-info">
                        utama
                      </span>
                      <span className="ml-1 text-xs font-normal text-muted">
                        (Anda)
                      </span>
                    </>
                  )}
                </Td>
                <Td>{a.username}</Td>
                <Td className="whitespace-nowrap text-muted">
                  {a.terakhirLogin}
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
                    {!a.utama && (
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
      </div>
    </Panel>
  );
}

function FormAkun({
  akun,
  terpakai,
  sibuk,
  onSimpan,
  onBatal,
}: {
  akun?: Akun;
  terpakai: string[];
  sibuk: boolean;
  onSimpan: (nama: string, username: string) => void;
  onBatal: () => void;
}) {
  const [galat, setGalat] = useState<{ nama?: string; username?: string }>({});

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const nama = String(data.get("nama")).trim();
    const username = String(data.get("username")).trim();
    const salah: typeof galat = {};
    if (!nama) salah.nama = "Nama wajib diisi.";
    if (!username) salah.username = "Username wajib diisi.";
    else if (!/^[\w.-]+$/.test(username))
      salah.username = "Pakai huruf, angka, titik, strip, atau garis bawah.";
    else if (terpakai.includes(username.toLowerCase()))
      salah.username = "Username sudah dipakai akun lain.";
    setGalat(salah);
    if (!salah.nama && !salah.username) onSimpan(nama, username);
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
        <Field id="akun-nama" label="Nama" galat={galat.nama}>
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
      </div>
      <div className="flex gap-2.5">
        <Button type="submit" size="sm" disabled={sibuk}>
          Simpan
        </Button>
        <Button variant="outline" size="sm" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </form>
  );
}

/* ---------- Log aktivitas ---------- */
const rapikan = (rincian: string) =>
  modeScreenshot ? rincian.replace(" (mode demo)", "") : rincian;

function DaftarLog() {
  const { data } = useKoleksi(koleksiLog);
  const log = data.toSorted((a, b) => b.waktu.localeCompare(a.waktu));
  return (
    <Panel className="flex flex-col gap-3.5">
      <div>
        <h2 className="text-[17px] text-brand-dark">Log aktivitas</h2>
        <p className="mt-0.5 text-[13px] text-muted">
          Hanya dapat dilihat, tidak dapat diubah atau dihapus. Disimpan minimal
          1 tahun.
        </p>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-sm">
          <thead>
            <tr>
              <Th>Waktu</Th>
              <Th>Admin</Th>
              <Th>Jenis aksi</Th>
              <Th>Rincian</Th>
            </tr>
          </thead>
          <tbody>
            {log.map((l) => (
              <tr key={l.id}>
                <Td className="whitespace-nowrap text-muted">
                  {waktuPendek(l.waktu)}
                </Td>
                <Td className="font-semibold whitespace-nowrap">{l.admin}</Td>
                <Td className="whitespace-nowrap">{l.aksi}</Td>
                <Td className="wrap-anywhere text-muted">{rapikan(l.rincian)}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/* ---------- Ubah kata sandi ---------- */
const MIN_SANDI = 8;

function UbahSandi() {
  const toast = useToast();
  const [galat, setGalat] = useState<Record<string, string>>({});

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const [lama, baru, ulang] = ["lama", "baru", "ulang"].map((k) =>
      String(data.get(k)),
    );
    const salah: Record<string, string> = {};
    if (!lama) salah.lama = "Kata sandi lama wajib diisi.";
    if (baru.length < MIN_SANDI)
      salah.baru = `Kata sandi baru minimal ${MIN_SANDI} karakter.`;
    if (ulang !== baru) salah.ulang = "Kata sandi tidak sama.";
    setGalat(salah);
    if (Object.keys(salah).length > 0) return;
    e.currentTarget.reset();
    toast(`Isian sudah benar. ${CATATAN}`);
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
          petunjuk={`Minimal ${MIN_SANDI} karakter.`}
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
          <Button type="submit">Simpan kata sandi</Button>
        </div>
      </form>
    </Panel>
  );
}
