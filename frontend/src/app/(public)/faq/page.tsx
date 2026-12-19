import type { Metadata } from "next";
import { Eyebrow } from "@/components/SectionTitle";
import FaqAccordion from "@/features/faq/FaqAccordion";
import KartuKontak from "@/features/kontak/KartuKontak";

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

        <KartuKontak />
      </section>
    </>
  );
}
