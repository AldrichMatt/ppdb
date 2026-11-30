import type { Metadata } from "next";
import FlowHeader from "@/components/FlowHeader";
import { Check, Download } from "@/components/Icons";
import { LogoKotak } from "@/components/Logo";
import StatusBadge from "@/components/StatusBadge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TahunAjaran } from "@/features/spmb/InfoSpmb";

export const metadata: Metadata = { title: "Pendaftaran terkirim" };

// Halaman dari versi sebelumnya. Tidak ada di mockup Revisi 3 (pendaftaran lewat
// Google Form), jadi disimpan dengan gaya baru tanpa ditautkan dari menu.
const contoh = {
  no: "PPDB-2027-0001",
  nama: "Ahmad Fauzan Ramadhan",
  lahir: "5 Oktober 2020",
};

const detail = [
  { k: "Nama siswa", v: contoh.nama },
  { k: "Tanggal lahir", v: contoh.lahir },
  { k: "Nama orang tua", v: "[Nama ayah], [Nama ibu]" },
  { k: "Tahun ajaran", v: <TahunAjaran key="tahun" /> },
];

const langkah = [
  "Gabung grup WhatsApp SPMB dan ikuti sosialisasi.",
  "Bayar biaya formulir dan psikotes langsung di sekolah.",
  "Pilih sesi psikotes dan wawancara lewat halaman cek status.",
];

export default function SelesaiPage() {
  return (
    <>
      <FlowHeader label="Info SPMB" />
      <main className="mx-auto grid max-w-[1100px] items-start gap-6 px-4 pt-10 md:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
              <Check size={28} />
            </span>
            <div>
              <h1 className="font-serif text-3xl leading-tight text-brand-dark md:text-4xl">
                Pendaftaran berhasil dikirim
              </h1>
              <p className="mt-2 leading-relaxed text-muted">
                Simpan nomor pendaftaran di bawah ini. Gunakan nomor WhatsApp
                dan tanggal lahir siswa untuk mengecek status dan memilih sesi
                tes.
              </p>
            </div>
          </div>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-mint-line bg-mint px-6 py-5">
              <div>
                <div className="text-[13px] text-muted">Nomor pendaftaran</div>
                <div className="text-[26px] font-bold text-brand-dark">
                  {contoh.no}
                </div>
              </div>
              <StatusBadge label="Terdaftar" besar />
            </div>
            <dl className="grid gap-4 px-6 py-5 sm:grid-cols-2">
              {detail.map((d) => (
                <div key={d.k}>
                  <dt className="text-[13px] text-muted">{d.k}</dt>
                  <dd className="font-semibold text-brand-dark">{d.v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button disabled title="Belum tersedia">
              <Download size={18} /> Unduh bukti pendaftaran (PDF)
            </Button>
            <ButtonLink href="/ppdb/status" variant="outline">
              Cek status pendaftaran
            </ButtonLink>
          </div>

          <Card className="p-6">
            <h2 className="text-lg text-brand-dark">Langkah berikutnya</h2>
            <ol className="mt-3 flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-brand">
              {langkah.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="flex flex-col gap-2">
          <div className="text-[13px] text-muted">
            Pratinjau bukti pendaftaran
          </div>
          <div className="rounded-xl border border-line bg-white p-6 text-[13px] leading-relaxed shadow-[0_20px_40px_-28px_rgba(20,53,45,.5)]">
            <div className="flex items-center gap-2.5 font-bold text-brand-dark">
              <LogoKotak ukuran={36} />
              SDIT Al-Hidayah Logam Bandung
            </div>
            <hr className="my-4 border-line" />
            <div className="font-bold text-brand-dark">
              Bukti Pendaftaran SPMB
            </div>
            <div className="mt-1.5 leading-7 text-muted">
              No. {contoh.no}
              <br />
              {contoh.nama}
              <br />
              Lahir {contoh.lahir}
              <br />
              Status: Terdaftar
            </div>
            <hr className="my-4 border-line" />
            <p className="text-muted">
              Bawa akta kelahiran, kartu keluarga, dan pas foto saat psikotes.
            </p>
          </div>
        </aside>
      </main>
    </>
  );
}
