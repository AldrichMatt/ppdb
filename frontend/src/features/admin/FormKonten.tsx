"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import type { BarisKonten, JenisKonten, StatusKonten } from "@/data/admin";
import { cn } from "@/lib/cn";
import UnggahFoto from "./UnggahFoto";

const pilihanStatus: { nama: StatusKonten; ket: string }[] = [
  {
    nama: "Draft",
    ket: "Konten disimpan, belum tampil di halaman publik.",
  },
  { nama: "Terbit", ket: "Konten langsung tampil di halaman publik." },
  {
    nama: "Arsip",
    ket: "Konten dipindahkan ke halaman Arsip dan tidak tampil di halaman utama.",
  },
];

export default function FormKonten({
  jenis,
  nama,
  baris,
  onSimpan,
}: {
  jenis: JenisKonten;
  nama: string;
  baris: BarisKonten | null; // null berarti menambah konten baru
  onSimpan: (baris: BarisKonten, pesan: string) => void;
}) {
  const [status, setStatus] = useState<StatusKonten>(baris?.status ?? "Draft");
  const [jadwal, setJadwal] = useState(false);
  const [galat, setGalat] = useState("");
  const tambahan = jenis.tambahan;

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const teks = (k: string) => String(data.get(k) ?? "").trim();
    if (!teks("judul")) {
      setGalat(`${jenis.labelJudul} wajib diisi.`);
      return;
    }
    onSimpan(
      {
        id: baris?.id ?? `baru-${crypto.randomUUID()}`,
        judul: teks("judul"),
        status,
        diubah: new Date().toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
        isi: teks("isi") || undefined,
        tambahan: teks("tambahan") || undefined,
      },
      baris ? "Perubahan disimpan." : `${jenis.label} ditambahkan.`,
    );
  }

  return (
    <form
      noValidate
      onSubmit={kirim}
      className="flex min-w-0 flex-[999_1_480px] flex-col gap-4 rounded-2xl border border-line bg-white p-5 max-sm:basis-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[17px] text-brand-dark">
          {baris ? "Edit" : "Tambah"} {nama}
        </h2>
        {baris && !jenis.tetap && baris.status !== "Arsip" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onSimpan({ ...baris, status: "Arsip" }, "Konten diarsipkan.")
            }
          >
            Arsipkan
          </Button>
        )}
      </div>

      <Field id="konten-judul" label={jenis.labelJudul} galat={galat}>
        <Input
          id="konten-judul"
          name="judul"
          defaultValue={baris?.judul}
          readOnly={jenis.tetap}
          galat={!!galat}
          onChange={() => galat && setGalat("")}
        />
      </Field>

      {tambahan && (
        <Field id="konten-tambahan" label={tambahan.label} className="max-w-sm">
          {tambahan.tipe === "pilihan" ? (
            <Select
              id="konten-tambahan"
              name="tambahan"
              defaultValue={baris?.tambahan}
            >
              {tambahan.opsi.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          ) : (
            <Input
              id="konten-tambahan"
              name="tambahan"
              type={tambahan.tipe === "tanggal" ? "date" : "text"}
              defaultValue={baris?.tambahan}
            />
          )}
        </Field>
      )}

      {jenis.isi && (
        <Field id="konten-isi" label={jenis.isi.label}>
          <Textarea
            id="konten-isi"
            name="isi"
            rows={jenis.isi.baris}
            defaultValue={baris?.isi}
          />
        </Field>
      )}

      {jenis.foto && <UnggahFoto {...jenis.foto} />}

      {jenis.urutan && (
        <Field
          id="konten-urutan"
          label="Urutan tampil"
          petunjuk="Angka kecil tampil lebih dulu."
          className="max-w-60"
        >
          <Input
            id="konten-urutan"
            type="number"
            min={0}
            defaultValue={0}
            className="max-w-40"
          />
        </Field>
      )}

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-brand-dark">
          Status
        </span>
        <div
          role="radiogroup"
          aria-label="Status konten"
          className="flex gap-1 rounded-xl bg-line-soft p-1"
        >
          {pilihanStatus.map((s) => (
            <button
              key={s.nama}
              type="button"
              role="radio"
              aria-checked={status === s.nama}
              onClick={() => setStatus(s.nama)}
              className={cn(
                "min-h-10 flex-1 rounded-lg text-[13px] font-semibold transition-colors",
                status === s.nama
                  ? "bg-white text-brand-dark shadow-sm"
                  : "text-muted hover:text-brand-dark",
              )}
            >
              {s.nama}
            </button>
          ))}
        </div>
        <div className="text-[13px] leading-normal text-muted">
          {pilihanStatus.find((s) => s.nama === status)?.ket}
        </div>
        <label className="flex min-h-10 items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={jadwal}
            onChange={(e) => setJadwal(e.target.checked)}
            className="size-4.5 shrink-0 accent-brand"
          />
          Jadwalkan terbit pada tanggal tertentu (opsional)
        </label>
        {jadwal && (
          <div className="grid animate-muncul gap-3.5 sm:max-w-md sm:grid-cols-2">
            <Field id="konten-tanggal" label="Tanggal terbit">
              <Input id="konten-tanggal" type="date" />
            </Field>
            <Field id="konten-jam" label="Jam">
              <Input id="konten-jam" type="time" defaultValue="08:00" />
            </Field>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2.5 border-t border-line-soft pt-4">
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}
