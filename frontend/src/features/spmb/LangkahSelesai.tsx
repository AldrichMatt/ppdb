"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { tautanGrupWa } from "@/lib/tautan";
import { usePengaturanSpmb } from "@/services/spmb";

// Langkah setelah orang tua mengirim Google Form. Grup WhatsApp dan jadwal
// sosialisasi diambil dari Pengaturan SPMB; bagian yang kosong tidak ditampilkan.
export default function LangkahSelesai() {
  const { pengaturan: p, memuat } = usePengaturanSpmb();
  const grupWa = memuat ? "" : tautanGrupWa(p.grupWa);
  const sosialisasi = memuat ? "" : p.sosialisasi.trim();

  return (
    <Card className="p-6">
      <h2 className="text-lg text-brand-dark">Langkah berikutnya</h2>
      <ol className="mt-3 flex list-decimal flex-col gap-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-brand">
        <li>
          Gabung grup WhatsApp SPMB dan ikuti sosialisasi orang tua.
          {sosialisasi && (
            <span className="mt-1 block whitespace-pre-line wrap-anywhere text-ink">
              {sosialisasi}
            </span>
          )}
          {grupWa && (
            <ButtonLink href={grupWa} variant="outline" luar className="mt-2.5">
              Gabung grup WhatsApp SPMB
            </ButtonLink>
          )}
        </li>
        <li>Bayar biaya formulir dan psikotes langsung di sekolah.</li>
        <li>
          Setelah pembayaran dicatat humas, pilih sesi psikotes dan wawancara
          lewat halaman cek status.
        </li>
      </ol>
    </Card>
  );
}
