import type { Metadata } from "next";
import FlowHeader from "@/components/FlowHeader";
import CekStatus from "@/features/spmb/CekStatus";

export const metadata: Metadata = { title: "Cek status SPMB" };

export default function StatusPage() {
  return (
    <>
      <FlowHeader label="Info SPMB" />
      <main className="mx-auto flex max-w-[960px] flex-col gap-5 px-4 pt-10 md:px-6">
        <div>
          <h1 className="font-serif text-4xl text-brand-dark">
            Cek status pendaftaran
          </h1>
          <p className="mt-2 text-muted">
            Masukkan nomor WhatsApp yang diisi di formulir dan tanggal lahir
            calon siswa.
          </p>
        </div>
        <CekStatus />
      </main>
    </>
  );
}
