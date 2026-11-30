"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { AdminJudul, Th } from "@/components/AdminUi";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { googleForm, nominal, sesiTes, type PeriodeSpmb } from "@/data/spmb";
import { cn } from "@/lib/cn";
import { ribuan } from "@/lib/format";
import {
  simpanPeriodeSpmb,
  useDiBrowser,
  usePeriodeSpmb,
} from "@/lib/pengaturan-spmb";

export default function PengaturanSpmb() {
  const tersimpan = usePeriodeSpmb();
  // Dimuat ulang sekali setelah nilai dari browser terbaca. Menyimpan tidak
  // memuat ulang form, supaya isian lain yang sedang diubah tidak hilang.
  const diBrowser = useDiBrowser();
  return <FormPengaturan key={String(diBrowser)} awal={tersimpan} />;
}

const daftarBiaya = [
  { id: "pendaftaran", label: "Biaya pendaftaran (formulir)" },
  { id: "psikotes", label: "Biaya psikotes (formulir)" },
  { id: "pangkalPutra", label: "Uang pangkal putra (5 stel seragam)" },
  {
    id: "pangkalPutri",
    label: "Uang pangkal putri (5 stel seragam + kerudung)",
  },
  { id: "nafaqah", label: "Nafaqah / NPP bulan Juli" },
  { id: "kegiatan", label: "Program kegiatan & bahan ajar / tahun" },
] as const;

function FormPengaturan({ awal }: { awal: PeriodeSpmb }) {
  const toast = useToast();
  const [p, setP] = useState(awal);
  const [galat, setGalat] = useState("");
  const ubah = (bagian: Partial<PeriodeSpmb>) => {
    setP({ ...p, ...bagian });
    setGalat("");
  };

  function kirim(e: FormEvent) {
    e.preventDefault();
    if (!p.buka || !p.tutup || p.tutup < p.buka) {
      setGalat("Tanggal tutup tidak boleh sebelum tanggal buka.");
      document.getElementById("atur-tutup")?.focus();
      return;
    }
    toast(
      simpanPeriodeSpmb(p)
        ? "Periode dan kuota tersimpan di browser ini. Pengaturan lain menunggu backend."
        : "Browser ini tidak mengizinkan penyimpanan, perubahan tidak tersimpan.",
    );
  }

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-4.5">
      <AdminJudul atas="SPMB" judul="Pengaturan SPMB">
        <Button type="submit">Simpan semua perubahan</Button>
      </AdminJudul>

      <Bagian
        judul="Periode pendaftaran"
        aksi={
          <Sakelar aktif={p.aktif} onUbah={(aktif) => ubah({ aktif })} />
        }
      >
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field id="atur-ta" label="Tahun ajaran">
            <Input
              id="atur-ta"
              value={p.tahunAjaran}
              onChange={(e) => ubah({ tahunAjaran: e.target.value })}
            />
          </Field>
          <Field id="atur-buka" label="Tanggal buka">
            <Input
              id="atur-buka"
              type="date"
              value={p.buka}
              onChange={(e) => ubah({ buka: e.target.value })}
            />
          </Field>
          <Field id="atur-tutup" label="Tanggal tutup" galat={galat}>
            <Input
              id="atur-tutup"
              type="date"
              value={p.tutup}
              galat={!!galat}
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
          <Field id="atur-kuota" label="Jumlah siswa yang dapat diterima">
            <Input
              id="atur-kuota"
              type="number"
              min={1}
              value={p.kuota}
              onChange={(e) =>
                ubah({ kuota: Math.max(1, Number(e.target.value)) })
              }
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
          <div className="grid gap-3.5 sm:grid-cols-3">
            <Field id="atur-acuan" label="Tanggal acuan usia">
              <Input id="atur-acuan" type="date" defaultValue="2027-07-30" />
            </Field>
            <Field id="atur-usia-tahun" label="Usia minimal (tahun)">
              <Input
                id="atur-usia-tahun"
                type="number"
                min={0}
                defaultValue={6}
              />
            </Field>
            <Field id="atur-usia-bulan" label="+ bulan">
              <Input
                id="atur-usia-bulan"
                type="number"
                min={0}
                max={11}
                defaultValue={6}
              />
            </Field>
          </div>
          <Catatan>
            Pendaftar di bawah batas ini diberi tanda &quot;usia kurang&quot; di
            data pendaftar.
          </Catatan>
        </Bagian>
      </div>

      <BagianSesi />

      <Bagian judul="Rincian biaya">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {daftarBiaya.map((b) => (
            <InputRupiah
              key={b.id}
              id={`atur-biaya-${b.id}`}
              label={b.label}
              awal={nominal[b.id]}
            />
          ))}
        </div>
      </Bagian>

      <Bagian judul="Google Form & Spreadsheet SPMB">
        <Field
          id="atur-form"
          label="Tautan Google Form pendaftaran"
          petunjuk="Tempel tautan …/viewform dari tombol Kirim di Google Form; ?embedded=true ditambahkan otomatis."
        >
          <Input id="atur-form" type="url" defaultValue={googleForm} />
        </Field>
        <Field
          id="atur-sheet"
          label="Tautan Google Spreadsheet hasil formulir"
        >
          <Input
            id="atur-sheet"
            type="url"
            defaultValue="https://docs.google.com/spreadsheets/d/[ID-spreadsheet]/edit"
          />
        </Field>
        <Field
          id="atur-script"
          label="URL Apps Script (penghubung website ↔ Spreadsheet)"
          petunjuk="Format: https://script.google.com/macros/s/…/exec"
        >
          <Input
            id="atur-script"
            type="url"
            defaultValue="https://script.google.com/macros/s/[ID-deployment]/exec"
          />
        </Field>
        <div className="rounded-xl bg-ok-soft px-3.5 py-2.5 text-[13px] font-semibold text-ok">
          Apps Script terhubung. Setiap kali disimpan, kuota, syarat usia, dan
          sesi ikut dikirim ke Spreadsheet.
        </div>
        <Catatan>
          Data pendaftar tidak disimpan di database website; cek status, pilih
          sesi, dan dashboard membaca Spreadsheet lewat Apps Script.
        </Catatan>
      </Bagian>

      <Bagian judul="Grup WhatsApp & sosialisasi">
        <Field id="atur-wa" label="Tautan undangan grup WhatsApp SPMB">
          <Input
            id="atur-wa"
            type="url"
            placeholder="https://chat.whatsapp.com/…"
          />
        </Field>
        <Field id="atur-sosialisasi" label="Keterangan jadwal sosialisasi">
          <Textarea
            id="atur-sosialisasi"
            rows={3}
            defaultValue="Sabtu, 10 Oktober 2026 di sekolah (wajib bagi orang tua)"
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
type BarisSesi = {
  id: number;
  nama: string;
  tanggal: string;
  jam: string;
  kapasitas: number;
  terisi: number;
};

function BagianSesi() {
  const [sesi, setSesi] = useState<BarisSesi[]>(() =>
    sesiTes.map((s, i) => ({ id: i + 1, ...s })),
  );
  const ubah = (id: number, bagian: Partial<BarisSesi>) =>
    setSesi(sesi.map((s) => (s.id === id ? { ...s, ...bagian } : s)));

  return (
    <Bagian
      judul="Sesi psikotes & wawancara"
      aksi={
        <Button
          variant="outline"
          onClick={() =>
            setSesi([
              ...sesi,
              {
                id: Math.max(0, ...sesi.map((s) => s.id)) + 1,
                nama: "",
                tanggal: "",
                jam: "",
                kapasitas: 20,
                terisi: 0,
              },
            ])
          }
        >
          + Tambah sesi
        </Button>
      }
    >
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr>
              <Th>Nama sesi</Th>
              <Th>Tanggal</Th>
              <Th>Jam</Th>
              <Th>Kapasitas</Th>
              <Th>Terisi</Th>
              <Th>
                <span className="sr-only">Aksi</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {sesi.map((s) => (
              <tr key={s.id} className="border-b border-line-soft">
                <td className="px-3 py-2">
                  <Input
                    aria-label="Nama sesi"
                    value={s.nama}
                    onChange={(e) => ubah(s.id, { nama: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2">
                  <Input
                    aria-label="Tanggal sesi"
                    type="date"
                    value={s.tanggal}
                    onChange={(e) => ubah(s.id, { tanggal: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2">
                  <Input
                    aria-label="Jam sesi"
                    placeholder="08.00–10.00"
                    value={s.jam}
                    onChange={(e) => ubah(s.id, { jam: e.target.value })}
                  />
                </td>
                <td className="w-28 px-3 py-2">
                  <Input
                    aria-label="Kapasitas"
                    type="number"
                    min={1}
                    value={s.kapasitas}
                    onChange={(e) =>
                      ubah(s.id, { kapasitas: Number(e.target.value) })
                    }
                  />
                </td>
                <td className="px-3 py-2 font-bold whitespace-nowrap text-brand-dark tabular-nums">
                  {s.terisi} / {s.kapasitas}
                </td>
                <td className="px-3 py-2 text-right">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={s.terisi > 0}
                    title={
                      s.terisi > 0
                        ? "Sesi yang sudah berisi peserta tidak dapat dihapus"
                        : undefined
                    }
                    onClick={() => setSesi(sesi.filter((x) => x.id !== s.id))}
                  >
                    Hapus
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Catatan>
        Sesi yang penuh otomatis tidak bisa dipilih pendaftar. Sesi yang sudah
        berisi peserta tidak dapat dihapus.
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
  awal,
}: {
  id: string;
  label: string;
  awal: number;
}) {
  const [nilai, setNilai] = useState(ribuan(awal));
  return (
    <Field id={id} label={label}>
      <div className="flex overflow-hidden rounded-xl border border-line-strong bg-white transition-shadow focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30">
        <span className="flex min-h-12 items-center border-r border-line-strong bg-mist px-3 text-sm font-semibold text-muted">
          Rp
        </span>
        <input
          id={id}
          inputMode="numeric"
          placeholder="0"
          value={nilai}
          onChange={(e) => setNilai(ribuan(e.target.value))}
          className="min-w-0 flex-1 px-3 text-[15px] tabular-nums outline-none"
        />
      </div>
    </Field>
  );
}
