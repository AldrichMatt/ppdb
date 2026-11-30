import type { Metadata } from "next";
import FlowHeader from "@/components/FlowHeader";
import IsiPendaftaran from "@/features/spmb/IsiPendaftaran";

export const metadata: Metadata = { title: "Formulir pendaftaran SPMB" };

export default function DaftarPage() {
  return (
    <>
      <FlowHeader label="← Kembali ke info SPMB" labelHp="← Info SPMB" />
      <main className="mx-auto flex max-w-[1100px] flex-col gap-5 px-4 pt-9 md:px-6">
        <IsiPendaftaran />
      </main>
    </>
  );
}
