"use client";

import { WhatsApp } from "@/components/Icons";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useKontak } from "./useKontak";

/** Kartu kontak dan peta di halaman FAQ & Kontak. */
export default function KartuKontak() {
  const k = useKontak();
  return (
    <div className="flex flex-wrap items-stretch gap-5">
      <Card className="flex min-w-0 flex-[1_1_360px] flex-col gap-3.5 p-7 text-[15px] leading-relaxed">
        <div className="wrap-anywhere">
          <b className="text-brand-dark">Alamat</b>
          <br />
          <span className="whitespace-pre-line">{k.alamat}</span>
          <br />
          <a
            href={k.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline-offset-4 hover:underline"
          >
            Buka di Google Maps →<span className="sr-only"> (tab baru)</span>
          </a>
        </div>
        <div>
          <b className="text-brand-dark">WhatsApp Humas SPMB</b>
          <br />
          {k.waHumas}
        </div>
        <div>
          <b className="text-brand-dark">Jam layanan</b>
          <br />
          {k.jamLayanan}
        </div>
        <div>
          <b className="text-brand-dark">Media sosial</b>
          <span className="flex flex-col items-start font-semibold">
            {k.sosial.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 wrap-anywhere hover:underline"
              >
                {s.akun ? `${s.nama}: ${s.akun}` : s.nama}
                <span className="sr-only"> (buka di tab baru)</span>
              </a>
            ))}
          </span>
        </div>
        <ButtonLink href={k.waHumasLink} luar className="mt-1 self-start">
          <WhatsApp size={20} /> Chat WhatsApp Humas
        </ButtonLink>
      </Card>

      <div className="min-h-[340px] min-w-0 flex-[2_1_480px] overflow-hidden rounded-2xl border border-line ph">
        <iframe
          src={k.mapsEmbed}
          title={`Peta lokasi ${k.nama}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block size-full min-h-[340px] border-0"
        />
      </div>
    </div>
  );
}
