import type { Metadata } from "next";
import FlowHeader from "@/components/FlowHeader";
import { Check } from "@/components/Icons";
import { ButtonLink } from "@/components/ui/Button";
import { TahunAjaran } from "@/features/spmb/InfoSpmb";
import LangkahSelesai from "@/features/spmb/LangkahSelesai";

export const metadata: Metadata = { title: "Formulir terkirim" };

// Halaman terima kasih setelah mengisi Google Form pendaftaran. Tidak ditautkan
// dari menu; tautannya bisa dipasang di pesan konfirmasi Google Form. Data
// pendaftar ada di Spreadsheet, jadi halaman ini tidak menampilkan data pribadi.
export default function SelesaiPage() {
  return (
    <>
      <FlowHeader label="Info SPMB" />
      <main className="mx-auto flex max-w-[760px] flex-col gap-5 px-4 pt-10 pb-16 md:px-6">
        <div className="flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
            <Check size={28} />
          </span>
          <div>
            <div className="text-[13px] font-semibold tracking-wide text-brand uppercase">
              SPMB <TahunAjaran />
            </div>
            <h1 className="mt-1 font-serif text-3xl leading-tight text-brand-dark md:text-4xl">
              Formulir pendaftaran terkirim
            </h1>
            <p className="mt-2 leading-relaxed text-muted">
              Terima kasih. Data calon siswa sudah diterima sekolah. Nomor
              pendaftaran dibuat otomatis dan bisa dilihat di halaman cek status
              dengan nomor WhatsApp dan tanggal lahir calon siswa.
            </p>
          </div>
        </div>

        <LangkahSelesai />

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/ppdb/status">Cek status pendaftaran</ButtonLink>
          <ButtonLink href="/ppdb" variant="outline">
            Kembali ke Info SPMB
          </ButtonLink>
        </div>
      </main>
    </>
  );
}
