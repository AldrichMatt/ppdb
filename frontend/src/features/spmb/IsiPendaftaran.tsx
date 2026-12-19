"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { tanggalPanjang } from "@/lib/format";
import { tautanForm } from "@/lib/tautan";
import { usePengaturanSpmb, useSpmbDibuka } from "@/services/spmb";
import GalatSpmb from "./GalatSpmb";

const langkah = [
  "Isi formulir di bawah dengan data calon siswa dan orang tua.",
  "Datang ke sekolah pada 1–2 Oktober 2026 dengan membawa akta kelahiran asli.",
  "Pantau tahapan berikutnya di halaman cek status.",
];

export default function IsiPendaftaran() {
  const dibuka = useSpmbDibuka();
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  const form = tautanForm(p.googleForm);

  return (
    <>
      <div>
        <div className="text-sm font-semibold text-muted">
          SPMB{!memuat && ` ${p.tahunAjaran}`}
        </div>
        <h1 className="mt-1.5 font-serif text-4xl text-brand-dark">
          Formulir pendaftaran
        </h1>
      </div>

      {galat || belumDiatur ? (
        <GalatSpmb />
      ) : memuat ? (
        <Card className="p-8 text-muted" aria-busy="true">
          Memuat…
        </Card>
      ) : dibuka && form ? (
        <>
          <Card className="p-6 md:p-7">
            <ol className="grid gap-4 md:grid-cols-3">
              {langkah.map((l, i) => (
                <li
                  key={l}
                  className="flex items-start gap-3 text-[15px] leading-relaxed"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint text-sm font-bold text-brand"
                  >
                    {i + 1}
                  </span>
                  {l}
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <iframe
              src={form}
              title="Google Form pra-pendaftaran SPMB"
              className="block h-[1400px] w-full border-0"
            >
              Memuat formulir…
            </iframe>
          </Card>
          <p className="text-sm text-muted">
            Formulir tidak muncul?{" "}
            <a
              href={form.replace("?embedded=true", "")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold"
            >
              Buka Google Form di tab baru ↗
            </a>
          </p>
        </>
      ) : (
        <Card className="flex flex-col items-start gap-3 p-8">
          <h2 className="text-xl text-brand-dark">
            {dibuka ? "Formulir belum tersedia" : "Pendaftaran belum dibuka"}
          </h2>
          <p className="text-muted">
            Pra-pendaftaran SPMB dibuka setiap Juli–September (periode{" "}
            {tanggalPanjang(p.buka)} – {tanggalPanjang(p.tutup)}). Silakan baca
            syarat dan rincian biaya terlebih dahulu.
          </p>
          <ButtonLink href="/ppdb" variant="outline">
            Lihat info SPMB
          </ButtonLink>
        </Card>
      )}
    </>
  );
}
