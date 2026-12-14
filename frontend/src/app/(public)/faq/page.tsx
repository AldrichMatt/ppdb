import type { Metadata } from "next";
import { WhatsApp } from "@/components/Icons";
import { Eyebrow } from "@/components/SectionTitle";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { sekolah } from "@/data/sekolah";
import FaqAccordion from "@/features/faq/FaqAccordion";

export const metadata: Metadata = { title: "FAQ & kontak" };

export default function FaqPage() {
  return (
    <>
      <section className="mx-auto max-w-[920px] px-4 pt-12 md:px-8">
        <Eyebrow>FAQ</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl text-brand-dark">
          Pertanyaan yang sering ditanyakan
        </h1>
        <FaqAccordion />
      </section>

      <section
        id="kontak"
        className="mx-auto flex max-w-[1200px] scroll-mt-10 flex-col gap-5 px-4 pt-20 md:px-8"
      >
        <div>
          <Eyebrow>Kontak</Eyebrow>
          <h2 className="mt-2 font-serif text-3xl text-brand-dark">
            Masih ada pertanyaan?
          </h2>
          <p className="mt-2 leading-relaxed text-muted">
            Hubungi Humas SPMB langsung melalui WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-stretch gap-5">
          <Card className="flex min-w-0 flex-[1_1_360px] flex-col gap-3.5 p-7 text-[15px] leading-relaxed">
            <div>
              <b className="text-brand-dark">Alamat</b>
              <br />
              {sekolah.alamat}
              <br />
              <a
                href={sekolah.maps}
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
              {sekolah.waHumas}
            </div>
            <div>
              <b className="text-brand-dark">Jam layanan</b>
              <br />
              {sekolah.jamLayanan}
            </div>
            <div>
              <b className="text-brand-dark">Media sosial</b>
              <span className="flex flex-col items-start font-semibold">
                {sekolah.sosial.map((s) => (
                  <a
                    key={s.nama}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 hover:underline"
                  >
                    {s.nama}: {s.akun}
                    <span className="sr-only"> (buka di tab baru)</span>
                  </a>
                ))}
              </span>
            </div>
            <ButtonLink
              href={sekolah.waHumasLink}
              luar
              className="mt-1 self-start"
            >
              <WhatsApp size={20} /> Chat WhatsApp Humas
            </ButtonLink>
          </Card>

          <div className="min-h-[340px] min-w-0 flex-[2_1_480px] overflow-hidden rounded-2xl border border-line ph">
            <iframe
              src={sekolah.mapsEmbed}
              title="Peta lokasi SDIT Al-Hidayah Logam Bandung"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block size-full min-h-[340px] border-0"
            />
          </div>
        </div>
      </section>
    </>
  );
}
