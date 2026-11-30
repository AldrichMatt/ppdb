import type { Metadata } from "next";
import Placeholder from "@/components/Placeholder";
import SectionTitle, { Eyebrow } from "@/components/SectionTitle";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fasilitas, sejarah, visi } from "@/data/profil";
import DaftarGuru from "@/features/profil/DaftarGuru";
import MisiCard from "@/features/profil/MisiCard";
import ProgramTabs from "@/features/profil/ProgramTabs";

export const metadata: Metadata = { title: "Profil sekolah" };

export default function ProfilPage() {
  return (
    <>
      <section className="border-b border-line bg-[#EEF4F0]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-14 md:px-8">
          <Eyebrow>Profil sekolah</Eyebrow>
          <h1 className="font-serif text-4xl text-brand-dark md:text-[44px] md:leading-tight">
            Mengenal SDIT Al-Hidayah
          </h1>
          <p className="max-w-[720px] text-[17px] leading-relaxed whitespace-pre-line text-muted">
            {sejarah}
          </p>
        </div>
      </section>

      <section
        id="visi-misi"
        className="mx-auto grid max-w-[1200px] scroll-mt-24 gap-5 px-4 pt-16 md:grid-cols-2 md:px-8"
      >
        <div className="flex flex-col justify-center gap-4 rounded-2xl bg-brand-dark p-8 pola md:p-10">
          <p className="text-[13px] font-bold tracking-[.12em] text-gold uppercase">
            Visi
          </p>
          <p className="font-serif text-2xl leading-snug text-white md:text-[28px]">
            “{visi}”
          </p>
        </div>
        <MisiCard />
      </section>

      <section
        id="guru"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-20 md:px-8"
      >
        <SectionTitle eyebrow="Guru & tenaga kependidikan">
          Pendidik kami
        </SectionTitle>
        <DaftarGuru />
      </section>

      <section
        id="program"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-20 md:px-8"
      >
        <SectionTitle eyebrow="Program">Program & ekstrakurikuler</SectionTitle>
        <ProgramTabs />
      </section>

      <section
        id="fasilitas"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-20 md:px-8"
      >
        <SectionTitle eyebrow="Fasilitas">Sarana belajar</SectionTitle>
        <div className="mt-7 grid gap-4.5 sm:grid-cols-2 lg:grid-cols-4">
          {fasilitas.map((f) => (
            <Card key={f}>
              <Placeholder label={`[Foto ${f}]`} className="h-[170px] w-full" />
              <div className="p-4 font-bold text-brand-dark">[{f}]</div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-20 md:px-8">
        <Card className="flex flex-wrap items-center justify-between gap-4 p-8">
          <div>
            <h2 className="text-[22px] text-brand-dark">
              Tertarik mendaftarkan putra-putri Anda?
            </h2>
            <p className="mt-1.5 text-muted">
              Baca syarat, tahapan, dan rincian biaya SPMB.
            </p>
          </div>
          <ButtonLink href="/ppdb">Info SPMB</ButtonLink>
        </Card>
      </section>
    </>
  );
}
