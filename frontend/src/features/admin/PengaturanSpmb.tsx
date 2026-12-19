"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { AdminJudul, Th } from "@/components/AdminUi";
import Muat from "@/components/Muat";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useAksi } from "@/components/ui/useAksi";
import { cn } from "@/lib/cn";
import { ribuan } from "@/lib/format";
import { tautanForm, tautanGrupWa } from "@/lib/tautan";
import {
  simpanPengaturan,
  terisiSesi,
  usePengaturanSpmb,
  useRingkasan,
} from "@/services/spmb";
import type { KodeBiaya, PengaturanSpmb, Sesi } from "@/services/tipe";

export default function HalamanPengaturan() {
  const { pengaturan, ada, siap, galat, cobaLagi } = usePengaturanSpmb();
  // Formulir dipasang setelah data server dimuat supaya isinya tidak tertimpa.
  if (siap)
    return (
      <FormPengaturan key={pengaturan.id || "baru"} awal={pengaturan} baru={!ada} />
    );
  return (
    <>
      <AdminJudul atas="SPMB" judul="Pengaturan SPMB" />
      <Muat
        data={[]}
        memuat={!galat}
        galat={galat}
        cobaLagi={cobaLagi}
        kosong=""
      >
        {() => null}
      </Muat>
    </>
  );
}

let nomorSesi = 0;
/** Id sementara untuk sesi yang belum tersimpan di server. */
const idSementara = () => `baru-${Date.now().toString(36)}-${++nomorSesi}`;

const daftarBiaya: { id: KodeBiaya; label: string }[] = [
  { id: "pendaftaran", label: "Biaya pendaftaran (formulir)" },
  { id: "psikotes", label: "Biaya psikotes (formulir)" },
  { id: "pangkalPutra", label: "Uang pangkal putra (5 stel seragam)" },
  {
    id: "pangkalPutri",
    label: "Uang pangkal putri (5 stel seragam + kerudung)",
  },
  { id: "nafaqah", label: "Nafaqah / NPP bulan Juli" },
  { id: "kegiatan", label: "Program kegiatan & bahan ajar / tahun" },
];

// Angka disimpan sebagai teks selama diketik supaya boleh dikosongkan dulu.
type IsianSesi = Omit<Sesi, "kapasitas"> & { kapasitas: string };
type Isian = Omit<
  PengaturanSpmb,
  "kuota" | "usiaTahun" | "usiaBulan" | "sesi" | "biaya"
> & {
  kuota: string;
  usiaTahun: string;
  usiaBulan: string;
  sesi: IsianSesi[];
  biaya: Record<KodeBiaya, string>;
};

const keIsian = (p: PengaturanSpmb): Isian => ({
  ...p,
  kuota: String(p.kuota),
  usiaTahun: String(p.usiaTahun),
  usiaBulan: String(p.usiaBulan),
  sesi: p.sesi.map((s) => ({ ...s, kapasitas: String(s.kapasitas) })),
  biaya: Object.fromEntries(
    daftarBiaya.map(({ id }) => [id, ribuan(p.biaya[id])]),
  ) as Isian["biaya"],
});

const dariIsian = (p: Isian): PengaturanSpmb => ({
  ...p,
  tahunAjaran: p.tahunAjaran.trim(),
  kuota: Number(p.kuota),
  usiaTahun: Number(p.usiaTahun),
  usiaBulan: Number(p.usiaBulan),
  sesi: p.sesi.map((s) => ({
    ...s,
    nama: s.nama.trim(),
    kapasitas: Number(s.kapasitas),
  })),
  biaya: Object.fromEntries(
    daftarBiaya.map(({ id }) => [id, Number(p.biaya[id].replace(/\D/g, ""))]),
  ) as PengaturanSpmb["biaya"],
  googleForm: tautanForm(p.googleForm) ?? "",
  grupWa: tautanGrupWa(p.grupWa) ?? "",
  sosialisasi: p.sosialisasi.trim(),
});

const bulat = (teks: string, min: number, maks: number) =>
  /^\d+$/.test(teks) && Number(teks) >= min && Number(teks) <= maks;

/** Kunci = id elemen yang salah, supaya bisa langsung difokuskan. */
function periksa(p: Isian, terisi: (s: IsianSesi) => number | null) {
  const salah: Record<string, string> = {};
  const [th1, th2] = p.tahunAjaran.trim().split("/").map(Number);
  if (!/^\d{4}\/\d{4}$/.test(p.tahunAjaran.trim()) || th2 !== th1 + 1)
    salah["atur-ta"] = "Isi dengan format 2027/2028.";
  if (!p.buka) salah["atur-buka"] = "Tanggal buka wajib diisi.";
  if (!p.tutup) salah["atur-tutup"] = "Tanggal tutup wajib diisi.";
  else if (p.tutup < p.buka)
    salah["atur-tutup"] = "Tanggal tutup tidak boleh sebelum tanggal buka.";
  if (!bulat(p.kuota, 1, 9999))
    salah["atur-kuota"] = "Isi dengan angka bulat minimal 1.";
  if (!p.acuanUsia) salah["atur-acuan"] = "Tanggal acuan wajib diisi.";
  if (!bulat(p.usiaTahun, 0, 20))
    salah["atur-usia-tahun"] = "Isi dengan angka bulat 0–20.";
  if (!bulat(p.usiaBulan, 0, 11))
    salah["atur-usia-bulan"] = "Isi dengan angka bulat 0–11.";

  p.sesi.forEach((s) => {
    const id = `sesi-${s.id}`;
    const isi = terisi(s) ?? 0;
    if (!s.nama.trim()) salah[`${id}-nama`] = "Nama sesi wajib diisi.";
    else if (s.nama.trim().length < 3)
      salah[`${id}-nama`] = "Nama sesi minimal 3 karakter.";
    else if (
      p.sesi.some(
        (x) =>
          x.id !== s.id &&
          x.nama.trim().toLowerCase() === s.nama.trim().toLowerCase(),
      )
    )
      salah[`${id}-nama`] = "Nama sesi tidak boleh sama.";
    if (!s.tanggal) salah[`${id}-tanggal`] = "Tanggal wajib diisi.";
    if (!s.mulai) salah[`${id}-mulai`] = "Jam mulai wajib diisi.";
    if (!s.selesai || s.selesai <= s.mulai)
      salah[`${id}-selesai`] = "Jam selesai harus setelah jam mulai.";
    if (!bulat(s.kapasitas, Math.max(1, isi), 9999))
      salah[`${id}-kapasitas`] = `Minimal ${Math.max(1, isi)}.`;
  });

  daftarBiaya.forEach(({ id }) => {
    if (!p.biaya[id]) salah[`atur-biaya-${id}`] = "Biaya wajib diisi.";
  });
  if (!p.googleForm.trim()) {
    if (p.aktif)
      salah["atur-form"] = "Wajib diisi sebelum pendaftaran dibuka.";
  } else if (tautanForm(p.googleForm) === null)
    salah["atur-form"] =
      "Pakai tautan https://docs.google.com/forms/…/viewform.";
  if (tautanGrupWa(p.grupWa) === null)
    salah["atur-wa"] = "Pakai tautan https://chat.whatsapp.com/…";
  if (p.spreadsheet.trim() && !/^https:\/\/docs\.google\.com\/spreadsheets\/\S+$/.test(p.spreadsheet.trim()))
    salah["atur-sheet"] = "Pakai tautan https://docs.google.com/spreadsheets/…";
  if (p.appsScript.trim() && !/^https:\/\/script\.google\.com\/\S+$/.test(p.appsScript.trim()))
    salah["atur-script"] = "Pakai tautan https://script.google.com/macros/…/exec";
  return salah;
}

function FormPengaturan({
  awal,
  baru,
}: {
  awal: PengaturanSpmb;
  baru: boolean;
}) {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const ringkasan = useRingkasan();
  const [p, setP] = useState(() => keIsian(awal));
  const [galat, setGalat] = useState<Record<string, string>>({});
  // Jumlah peserta per sesi dari Spreadsheet; null bila belum diketahui.
  const terisi = (s: IsianSesi) =>
    s.kode ? terisiSesi(ringkasan.data, s.kode) : 0;

  const ubah = (bagian: Partial<Isian>) => {
    setP({ ...p, ...bagian });
    setGalat({});
  };

  function kirim(e: FormEvent) {
    e.preventDefault();
    const salah = periksa(p, terisi);
    setGalat(salah);
    const pertama = Object.keys(salah)[0];
    if (pertama) {
      document.getElementById(pertama)?.focus();
      toast("Belum tersimpan. Periksa isian yang ditandai merah.", "galat");
      return;
    }
    // Pendaftar bisa memilih sesi ini dari tab lain setelah barisnya dihapus.
    const hilang = awal.sesi.find(
      (s) =>
        (terisiSesi(ringkasan.data, s.kode) ?? 0) > 0 &&
        !p.sesi.some((x) => x.id === s.id),
    );
    if (hilang) {
      const kembali = { ...hilang, kapasitas: String(hilang.kapasitas) };
      setP({ ...p, sesi: [...p.sesi, kembali] });
      toast(
        `Belum tersimpan. ${hilang.nama} sudah berisi peserta, jadi dikembalikan.`,
        "galat",
      );
      return;
    }
    void jalankan(async () => {
      const hasil = await simpanPengaturan(dariIsian(p));
      setP(keIsian(hasil));
      toast(baru ? "Periode SPMB dibuat." : "Pengaturan SPMB disimpan.");
    });
  }

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-4.5">
      <AdminJudul atas="SPMB" judul="Pengaturan SPMB">
        {baru && (
          <span className="text-sm text-muted">
            Periode SPMB belum ada di server. Lengkapi lalu simpan.
          </span>
        )}
        <Button type="submit" disabled={sibuk}>
          {sibuk ? "Menyimpan…" : "Simpan semua perubahan"}
        </Button>
      </AdminJudul>

      <Bagian
        judul="Periode pendaftaran"
        aksi={<Sakelar aktif={p.aktif} onUbah={(aktif) => ubah({ aktif })} />}
      >
        <div className="grid items-start gap-3.5 sm:grid-cols-3">
          <Field id="atur-ta" label="Tahun ajaran" galat={galat["atur-ta"]}>
            <Input
              id="atur-ta"
              maxLength={9}
              value={p.tahunAjaran}
              galat={!!galat["atur-ta"]}
              onChange={(e) => ubah({ tahunAjaran: e.target.value })}
            />
          </Field>
          <Field id="atur-buka" label="Tanggal buka" galat={galat["atur-buka"]}>
            <Input
              id="atur-buka"
              type="date"
              value={p.buka}
              galat={!!galat["atur-buka"]}
              onChange={(e) => ubah({ buka: e.target.value })}
            />
          </Field>
          <Field
            id="atur-tutup"
            label="Tanggal tutup"
            galat={galat["atur-tutup"]}
          >
            <Input
              id="atur-tutup"
              type="date"
              value={p.tutup}
              galat={!!galat["atur-tutup"]}
              onChange={(e) => ubah({ tutup: e.target.value })}
            />
          </Field>
        </div>
        <Catatan>
          Di luar periode ini formulir tidak ditampilkan dan tombol Daftar SPMB
          menjadi pudar.
        </Catatan>
      </Bagian>

      <div className="flex flex-wrap gap-4.5">
        <Bagian judul="Kuota penerimaan" className="flex-[1_1_280px]">
          <Field
            id="atur-kuota"
            label="Jumlah siswa yang dapat diterima"
            galat={galat["atur-kuota"]}
          >
            <Input
              id="atur-kuota"
              type="number"
              min={1}
              value={p.kuota}
              galat={!!galat["atur-kuota"]}
              onChange={(e) => ubah({ kuota: e.target.value })}
            />
          </Field>
          <Catatan>
            Apps Script di Spreadsheet menolak hasil &quot;Diterima&quot; bila
            kuota sudah penuh.
          </Catatan>
        </Bagian>
        <Bagian
          judul="Syarat usia"
          className="min-w-0 flex-[2_1_420px] max-sm:basis-full"
        >
          <div className="grid items-start gap-3.5 sm:grid-cols-3">
            <Field
              id="atur-acuan"
              label="Tanggal acuan usia"
              galat={galat["atur-acuan"]}
            >
              <Input
                id="atur-acuan"
                type="date"
                value={p.acuanUsia}
                galat={!!galat["atur-acuan"]}
                onChange={(e) => ubah({ acuanUsia: e.target.value })}
              />
            </Field>
            <Field
              id="atur-usia-tahun"
              label="Usia minimal (tahun)"
              galat={galat["atur-usia-tahun"]}
            >
              <Input
                id="atur-usia-tahun"
                type="number"
                min={0}
                value={p.usiaTahun}
                galat={!!galat["atur-usia-tahun"]}
                onChange={(e) => ubah({ usiaTahun: e.target.value })}
              />
            </Field>
            <Field
              id="atur-usia-bulan"
              label="+ bulan"
              galat={galat["atur-usia-bulan"]}
            >
              <Input
                id="atur-usia-bulan"
                type="number"
                min={0}
                max={11}
                value={p.usiaBulan}
                galat={!!galat["atur-usia-bulan"]}
                onChange={(e) => ubah({ usiaBulan: e.target.value })}
              />
            </Field>
          </div>
          <Catatan>
            Pendaftar di bawah batas ini diberi tanda &quot;usia kurang&quot; di
            data pendaftar.
          </Catatan>
        </Bagian>
      </div>

      <BagianSesi
        sesi={p.sesi}
        galat={galat}
        terisi={terisi}
        onUbah={(sesi) => ubah({ sesi })}
      />

      <Bagian judul="Rincian biaya">
        <div className="grid items-start gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {daftarBiaya.map((b) => (
            <InputRupiah
              key={b.id}
              id={`atur-biaya-${b.id}`}
              label={b.label}
              nilai={p.biaya[b.id]}
              galat={galat[`atur-biaya-${b.id}`]}
              onUbah={(nilai) => ubah({ biaya: { ...p.biaya, [b.id]: nilai } })}
            />
          ))}
        </div>
      </Bagian>

      <Bagian judul="Google Form & Spreadsheet SPMB">
        <Field
          id="atur-form"
          label="Tautan Google Form pendaftaran"
          petunjuk="Tempel tautan …/viewform dari tombol Kirim di Google Form; ?embedded=true ditambahkan otomatis. Wajib diisi sebelum pendaftaran dibuka."
          galat={galat["atur-form"]}
        >
          <Input
            id="atur-form"
            type="url"
            value={p.googleForm}
            galat={!!galat["atur-form"]}
            onChange={(e) => ubah({ googleForm: e.target.value })}
          />
        </Field>
        <Field
          id="atur-sheet"
          label="Tautan Google Spreadsheet hasil formulir"
          petunjuk="Dipakai tombol Buka Spreadsheet di panel admin. Boleh dikosongkan."
          galat={galat["atur-sheet"]}
        >
          <Input
            id="atur-sheet"
            type="url"
            autoComplete="off"
            placeholder="https://docs.google.com/spreadsheets/…"
            value={p.spreadsheet}
            galat={!!galat["atur-sheet"]}
            onChange={(e) => ubah({ spreadsheet: e.target.value })}
          />
        </Field>
        <Field
          id="atur-script"
          label="URL Apps Script (penghubung website ↔ Spreadsheet)"
          petunjuk="Demi keamanan, URL yang tersimpan tidak ditampilkan. Isi hanya bila ingin memasang atau mengganti."
          galat={galat["atur-script"]}
        >
          <Input
            id="atur-script"
            type="url"
            autoComplete="off"
            placeholder="https://script.google.com/macros/…/exec"
            value={p.appsScript}
            galat={!!galat["atur-script"]}
            onChange={(e) => ubah({ appsScript: e.target.value })}
          />
        </Field>
        <Catatan>
          Spreadsheet dan Apps Script membuka data pribadi pendaftar, jadi hanya
          disimpan di server. Data pendaftar tidak disimpan di database
          website; cek status, pilih sesi, dan dashboard membaca Spreadsheet
          lewat Apps Script.
        </Catatan>
      </Bagian>

      <Bagian judul="Grup WhatsApp & sosialisasi">
        <Field
          id="atur-wa"
          label="Tautan undangan grup WhatsApp SPMB"
          petunjuk="Tampil di hasil Cek status pendaftar. Boleh dikosongkan."
          galat={galat["atur-wa"]}
        >
          <Input
            id="atur-wa"
            type="url"
            placeholder="https://chat.whatsapp.com/…"
            value={p.grupWa}
            galat={!!galat["atur-wa"]}
            onChange={(e) => ubah({ grupWa: e.target.value })}
          />
        </Field>
        <Field id="atur-sosialisasi" label="Keterangan jadwal sosialisasi">
          <Textarea
            id="atur-sosialisasi"
            rows={3}
            value={p.sosialisasi}
            onChange={(e) => ubah({ sosialisasi: e.target.value })}
          />
        </Field>
        <Catatan>
          Tautan grup juga ditulis di pesan konfirmasi Google Form. Tidak
          memakai WhatsApp API.
        </Catatan>
      </Bagian>

    </form>
  );
}

/* ---------- Sesi psikotes & wawancara ---------- */
function BagianSesi({
  sesi,
  galat,
  terisi,
  onUbah,
}: {
  sesi: IsianSesi[];
  galat: Record<string, string>;
  terisi: (s: IsianSesi) => number | null;
  onUbah: (sesi: IsianSesi[]) => void;
}) {
  const ubah = (id: string, bagian: Partial<IsianSesi>) =>
    onUbah(sesi.map((s) => (s.id === id ? { ...s, ...bagian } : s)));

  const kolom = (
    s: IsianSesi,
    k: "nama" | "tanggal" | "mulai" | "selesai" | "kapasitas",
    label: string,
    type = "text",
  ) => {
    const id = `sesi-${s.id}-${k}`;
    return (
      <>
        <Input
          id={id}
          aria-label={label}
          type={type}
          maxLength={type === "text" ? 100 : undefined}
          value={s[k]}
          galat={!!galat[id]}
          onChange={(e) => ubah(s.id, { [k]: e.target.value })}
        />
        {galat[id] && (
          <span
            id={`${id}-galat`}
            className="mt-1 block text-xs font-semibold text-danger"
          >
            {galat[id]}
          </span>
        )}
      </>
    );
  };

  return (
    <Bagian
      judul="Sesi psikotes & wawancara"
      aksi={
        <Button
          variant="outline"
          onClick={() =>
            onUbah([
              ...sesi,
              {
                id: idSementara(),
                kode: "",
                nama: "",
                tanggal: sesi.at(-1)?.tanggal ?? "",
                mulai: "",
                selesai: "",
                kapasitas: "20",
              },
            ])
          }
        >
          + Tambah sesi
        </Button>
      }
    >
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead>
            <tr>
              <Th>Nama sesi</Th>
              <Th>Tanggal</Th>
              <Th>Jam mulai</Th>
              <Th>Jam selesai</Th>
              <Th>Kapasitas</Th>
              <Th>Terisi</Th>
              <Th>
                <span className="sr-only">Aksi</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {sesi.map((s) => {
              const isi = terisi(s);
              return (
                <tr key={s.id} className="border-b border-line-soft align-top">
                  <td className="px-2 py-2">{kolom(s, "nama", "Nama sesi")}</td>
                  <td className="w-44 px-2 py-2">
                    {kolom(s, "tanggal", "Tanggal sesi", "date")}
                  </td>
                  <td className="w-32 px-2 py-2">
                    {kolom(s, "mulai", "Jam mulai", "time")}
                  </td>
                  <td className="w-32 px-2 py-2">
                    {kolom(s, "selesai", "Jam selesai", "time")}
                  </td>
                  <td className="w-24 px-2 py-2">
                    {kolom(s, "kapasitas", "Kapasitas", "number")}
                  </td>
                  <td className="px-2 py-5 font-bold whitespace-nowrap text-brand-dark tabular-nums">
                    {isi ?? "–"} / {s.kapasitas || 0}
                  </td>
                  <td className="px-2 py-3.5 text-right">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={(isi ?? 0) > 0}
                      title={
                        (isi ?? 0) > 0
                          ? "Sesi yang sudah berisi peserta tidak dapat dihapus"
                          : undefined
                      }
                      onClick={() => onUbah(sesi.filter((x) => x.id !== s.id))}
                    >
                      Hapus
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {sesi.length === 0 && (
        <p className="text-sm text-muted">
          Belum ada sesi. Pendaftar belum bisa memilih sesi tes.
        </p>
      )}
      <Catatan>
        Sesi yang penuh otomatis tidak bisa dipilih pendaftar. Sesi yang sudah
        berisi peserta tidak dapat dihapus. Kolom Terisi diambil dari
        Spreadsheet; tanda – berarti jumlahnya belum dapat dimuat.
      </Catatan>
    </Bagian>
  );
}

/* ---------- Bagian kecil ---------- */
function Bagian({
  judul,
  aksi,
  className,
  children,
}: {
  judul: string;
  aksi?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-line bg-white p-5.5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] text-brand-dark">{judul}</h2>
        {aksi}
      </div>
      {children}
    </section>
  );
}

const Catatan = ({ children }: { children: ReactNode }) => (
  <p className="text-[13px] leading-normal text-muted">{children}</p>
);

function Sakelar({
  aktif,
  onUbah,
}: {
  aktif: boolean;
  onUbah: (aktif: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5">
      <span
        className={cn("text-sm font-bold", aktif ? "text-ok" : "text-muted")}
      >
        {aktif ? "Dibuka" : "Ditutup"}
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label="Status pendaftaran SPMB"
        checked={aktif}
        onChange={(e) => onUbah(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-[30px] w-[52px] rounded-full bg-[#AEB8B2] transition-colors peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold after:absolute after:top-[3px] after:left-[3px] after:size-6 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-[22px]"
      />
    </label>
  );
}

function InputRupiah({
  id,
  label,
  nilai,
  galat,
  onUbah,
}: {
  id: string;
  label: string;
  nilai: string;
  galat?: string;
  onUbah: (nilai: string) => void;
}) {
  return (
    <Field id={id} label={label} galat={galat}>
      <div
        className={cn(
          "flex overflow-hidden rounded-xl border bg-white transition-shadow focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30",
          galat ? "border-danger" : "border-line-strong",
        )}
      >
        <span className="flex min-h-12 items-center border-r border-line-strong bg-mist px-3 text-sm font-semibold text-muted">
          Rp
        </span>
        <input
          id={id}
          inputMode="numeric"
          placeholder="0"
          maxLength={15}
          value={nilai}
          aria-invalid={!!galat || undefined}
          aria-describedby={galat ? `${id}-galat` : undefined}
          onChange={(e) => onUbah(ribuan(e.target.value))}
          className="min-w-0 flex-1 px-3 text-[15px] tabular-nums outline-none"
        />
      </div>
    </Field>
  );
}
