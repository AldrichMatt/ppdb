import type { Metadata } from "next";
import { AdminJudul, Panel } from "@/components/AdminUi";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Pesan masuk" };

// Halaman dari versi sebelumnya. Mockup Revisi 3 dan desain basis data tidak
// punya fitur pesan (kontak langsung lewat WhatsApp), jadi belum ada di server.
export default function PesanPage() {
  return (
    <>
      <AdminJudul atas="Sistem" judul="Pesan masuk" />
      <Panel className="flex max-w-2xl flex-col items-start gap-3">
        <h2 className="text-[17px] text-brand-dark">Fitur belum tersedia</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Pengunjung menghubungi sekolah langsung melalui WhatsApp Humas,
          sehingga website belum menyimpan pesan masuk. Fitur ini baru bisa
          dipakai bila tim backend menambahkan penyimpanan pesan.
        </p>
        <ButtonLink href="/admin" variant="outline" size="sm">
          Kembali ke dashboard
        </ButtonLink>
      </Panel>
    </>
  );
}
