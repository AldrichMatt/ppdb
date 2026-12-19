"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Konfirmasi } from "@/components/ui/Dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useAksi } from "@/components/ui/useAksi";
import {
  MIN_JUDUL,
  namaJenis,
  type JenisKonten,
} from "@/data/jenis-konten";
import { cn } from "@/lib/cn";
import { isoDariWib, jamWib, tanggalWib } from "@/lib/format";
import { statusTersedia } from "@/services/data";
import { hapusKonten, simpanKonten, terjadwal } from "@/services/konten";
import type { JenisDaftar, Konten, StatusKonten } from "@/services/tipe";
import UnggahFoto from "./UnggahFoto";

function keterangan(status: StatusKonten, jenis: JenisKonten) {
  if (status === "Draft")
    return "Konten disimpan, belum tampil di halaman publik.";
  if (status === "Terbit") return "Konten langsung tampil di halaman publik.";
  return jenis.diArsip
    ? "Konten dipindahkan ke halaman Arsip dan tidak tampil di halaman utama."
    : "Konten tidak tampil lagi di halaman publik, tetapi tetap tersimpan di sini.";
}

type Galat = {
  judul?: string;
  tambahan?: string;
  email?: string;
  isi?: string;
  urutan?: string;
  tanggal?: string;
};

export default function FormKonten({
  jenis,
  baris,
  urutanBaru,
  sekarang,
  onSimpan,
  onHapus,
}: {
  jenis: JenisKonten;
  baris: Konten | null; // null berarti menambah konten baru
  urutanBaru: number;
  sekarang: number | null;
  onSimpan: (id: string) => void;
  onHapus: () => void;
}) {
  const toast = useToast();
  const { sibuk, jalankan } = useAksi();
  const kunci = jenis.kunci as JenisDaftar;
  const pilihanStatus = statusTersedia(kunci);
  const nantinya = !!baris && terjadwal(baris, sekarang);

  const [status, setStatus] = useState<StatusKonten>(
    baris?.status ?? pilihanStatus[0],
  );
  const [foto, setFoto] = useState(baris?.foto ?? null);
  const [jadwal, setJadwal] = useState(nantinya);
  const [galat, setGalat] = useState<Galat>({});
  const [konfirmasi, setKonfirmasi] = useState(false);

  const { tambahan, isi } = jenis;
  const nama = namaJenis(jenis);
  const lupakan = (k: keyof Galat) =>
    galat[k] && setGalat({ ...galat, [k]: undefined });

  async function simpan(konten: Konten, pesan: string) {
    let id = konten.id;
    const berhasil = await jalankan(async () => {
      id = (await simpanKonten(kunci, konten, baris)).id;
    });
    if (!berhasil) return;
    toast(pesan);
    onSimpan(id);
  }

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const teks = (k: string) => String(data.get(k) ?? "").trim();
    const kini = new Date();

    const salah: Galat = {};
    if (!teks("judul")) salah.judul = `${jenis.labelJudul} wajib diisi.`;
    else if (teks("judul").length < MIN_JUDUL)
      salah.judul = `Minimal ${MIN_JUDUL} karakter.`;
    if (tambahan?.wajib && !teks("tambahan"))
      salah.tambahan = `${tambahan.label} wajib diisi.`;
    if (jenis.email && !teks("email"))
      salah.email = `${jenis.email.label} wajib diisi.`;
    else if (jenis.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(teks("email")))
      salah.email = "Isi alamat email yang benar, mis. nama@sekolah.sch.id.";
    if (isi?.wajib && !teks("isi")) salah.isi = `${isi.label} wajib diisi.`;
    else if (isi?.min && teks("isi").length < isi.min)
      salah.isi = `${isi.label} minimal ${isi.min} karakter.`;
    if (jenis.urutan && !/^\d{1,4}$/.test(teks("urutan")))
      salah.urutan = "Isi dengan angka bulat 0–9999.";
    const pakaiJadwal = jadwal && status === "Terbit";
    const waktu =
      pakaiJadwal && teks("tanggal") && teks("jam")
        ? isoDariWib(teks("tanggal"), teks("jam"))
        : null;
    if (pakaiJadwal && !waktu)
      salah.tanggal = "Isi tanggal dan jam terbit.";
    else if (waktu && Date.parse(waktu) <= kini.getTime())
      salah.tanggal = "Jadwal terbit harus di waktu yang akan datang.";
    setGalat(salah);
    const pertama = Object.keys(salah)[0];
    if (pertama) {
      form.querySelector<HTMLElement>(`#konten-${pertama}`)?.focus();
      return;
    }

    // Tanggal terbit pertama dipertahankan, kecuali sebelumnya masih terjadwal.
    const terbitLama = nantinya ? null : (baris?.terbitPada ?? null);
    const terbitPada =
      waktu ??
      (status === "Terbit" ? (terbitLama ?? kini.toISOString()) : terbitLama);

    void simpan(
      {
        id: baris?.id ?? "",
        judul: teks("judul"),
        isi: isi ? teks("isi").replace(/\r\n/g, "\n") : "",
        tambahan: teks("tambahan"),
        email: jenis.email ? teks("email") : "",
        status,
        urutan: jenis.urutan ? Number(teks("urutan")) : 0,
        foto,
        terbitPada,
        diubah: kini.toISOString(),
        diarsipkan:
          status === "Arsip"
            ? (baris?.diarsipkan ?? kini.toISOString())
            : null,
      },
      baris ? "Perubahan disimpan." : `${jenis.label} ditambahkan.`,
    );
  }

  function arsipkan() {
    if (!baris) return;
    const kini = new Date().toISOString();
    void simpan(
      {
        ...baris,
        status: "Arsip",
        terbitPada: nantinya ? null : baris.terbitPada,
        diubah: kini,
        diarsipkan: kini,
      },
      "Konten diarsipkan.",
    );
  }

  async function hapus() {
    if (!baris) return;
    const berhasil = await jalankan(() => hapusKonten(kunci, baris));
    setKonfirmasi(false);
    if (!berhasil) return;
    toast(`${jenis.label} dihapus.`);
    onHapus();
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
        {baris && (
          <div className="flex gap-2">
            {baris.status !== "Arsip" && pilihanStatus.includes("Arsip") && (
              <Button
                variant="outline"
                size="sm"
                disabled={sibuk}
                onClick={arsipkan}
              >
                Arsipkan
              </Button>
            )}
            <Button
              variant="danger"
              size="sm"
              disabled={sibuk}
              onClick={() => setKonfirmasi(true)}
            >
              Hapus
            </Button>
          </div>
        )}
      </div>

      <Field id="konten-judul" label={jenis.labelJudul} galat={galat.judul}>
        <Input
          id="konten-judul"
          name="judul"
          maxLength={jenis.maksJudul}
          defaultValue={baris?.judul}
          galat={!!galat.judul}
          onChange={() => lupakan("judul")}
        />
      </Field>

      {tambahan && (
        <Field
          id="konten-tambahan"
          label={tambahan.label}
          galat={galat.tambahan}
          className="max-w-sm"
        >
          {tambahan.tipe === "pilihan" ? (
            <Select
              id="konten-tambahan"
              name="tambahan"
              defaultValue={baris?.tambahan}
            >
              {/* Kategori lama dari server tetap ada supaya tidak berubah diam-diam. */}
              {[
                ...tambahan.opsi,
                ...(baris?.tambahan && !tambahan.opsi.includes(baris.tambahan)
                  ? [baris.tambahan]
                  : []),
              ].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          ) : (
            <Input
              id="konten-tambahan"
              name="tambahan"
              type={tambahan.tipe === "tanggal" ? "date" : "text"}
              maxLength={tambahan.tipe === "teks" ? 100 : undefined}
              defaultValue={baris?.tambahan}
              galat={!!galat.tambahan}
              onChange={() => lupakan("tambahan")}
            />
          )}
        </Field>
      )}

      {jenis.email && (
        <Field
          id="konten-email"
          label={jenis.email.label}
          petunjuk={jenis.email.petunjuk}
          galat={galat.email}
          className="max-w-sm"
        >
          <Input
            id="konten-email"
            name="email"
            type="email"
            autoComplete="off"
            maxLength={254}
            defaultValue={baris?.email}
            galat={!!galat.email}
            onChange={() => lupakan("email")}
          />
        </Field>
      )}

      {isi && (
        <Field id="konten-isi" label={isi.label} galat={galat.isi}>
          <Textarea
            id="konten-isi"
            name="isi"
            rows={isi.baris}
            defaultValue={baris?.isi}
            galat={!!galat.isi}
            onChange={() => lupakan("isi")}
          />
        </Field>
      )}

      {jenis.foto && (
        <UnggahFoto
          label={jenis.foto.label}
          rasio={jenis.foto.rasio}
          placeholder={jenis.foto.placeholder}
          foto={foto}
          onUbah={setFoto}
        />
      )}

      {jenis.urutan && (
        <Field
          id="konten-urutan"
          label="Urutan tampil"
          petunjuk="Angka kecil tampil lebih dulu."
          galat={galat.urutan}
          className="max-w-60"
        >
          <Input
            id="konten-urutan"
            name="urutan"
            type="number"
            min={0}
            step={1}
            defaultValue={baris?.urutan ?? urutanBaru}
            galat={!!galat.urutan}
            onChange={() => lupakan("urutan")}
            className="max-w-40"
          />
        </Field>
      )}

      {pilihanStatus.length > 1 && (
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
                key={s}
                type="button"
                role="radio"
                aria-checked={status === s}
                onClick={() => setStatus(s)}
                className={cn(
                  "min-h-10 flex-1 rounded-lg text-[13px] font-semibold transition-colors",
                  status === s
                    ? "bg-white text-brand-dark shadow-sm"
                    : "text-muted hover:text-brand-dark",
                )}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="text-[13px] leading-normal text-muted">
            {jadwal && status === "Terbit"
              ? "Konten tampil di halaman publik setelah jadwalnya tiba."
              : keterangan(status, jenis)}
          </div>
          {status === "Terbit" && pilihanStatus.includes("Arsip") && (
            <>
              <label className="flex min-h-10 items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={jadwal}
                  onChange={(e) => {
                    setJadwal(e.target.checked);
                    lupakan("tanggal");
                  }}
                  className="size-4.5 shrink-0 accent-brand"
                />
                Jadwalkan terbit pada tanggal tertentu (opsional)
              </label>
              {jadwal && (
                <div className="grid animate-muncul items-start gap-3.5 sm:max-w-md sm:grid-cols-2">
                  <Field
                    id="konten-tanggal"
                    label="Tanggal terbit"
                    galat={galat.tanggal}
                  >
                    <Input
                      id="konten-tanggal"
                      name="tanggal"
                      type="date"
                      defaultValue={
                        nantinya && baris?.terbitPada
                          ? tanggalWib(baris.terbitPada)
                          : ""
                      }
                      galat={!!galat.tanggal}
                      onChange={() => lupakan("tanggal")}
                    />
                  </Field>
                  <Field id="konten-jam" label="Jam (WIB)">
                    <Input
                      id="konten-jam"
                      name="jam"
                      type="time"
                      defaultValue={
                        nantinya && baris?.terbitPada
                          ? jamWib(baris.terbitPada)
                          : "08:00"
                      }
                      onChange={() => lupakan("tanggal")}
                    />
                  </Field>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2.5 border-t border-line-soft pt-4">
        <Button type="submit" disabled={sibuk}>
          {sibuk ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>

      {konfirmasi && baris && (
        <Konfirmasi
          judul={`Hapus ${nama} ini?`}
          ya="Hapus permanen"
          sibuk={sibuk}
          onYa={hapus}
          onBatal={() => setKonfirmasi(false)}
        >
          “{baris.judul}” akan dihapus permanen dan tidak bisa dikembalikan.
          {pilihanStatus.includes("Arsip") &&
            " Pilih Arsipkan bila hanya ingin menyembunyikannya."}
        </Konfirmasi>
      )}
    </form>
  );
}
