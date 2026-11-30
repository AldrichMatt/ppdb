import type { Metadata } from "next";
import { Eyebrow } from "@/components/SectionTitle";
import ArsipFilter from "@/features/berita/ArsipFilter";

export const metadata: Metadata = { title: "Arsip" };

export default function ArsipPage() {
  return (
    <>
      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-8">
        <Eyebrow>Arsip</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl text-brand-dark">
          Dokumentasi sebelumnya
        </h1>
        <p className="mt-2.5 max-w-[680px] leading-relaxed text-muted">
          Konten lama seperti galeri, prestasi, dan berita tetap disimpan di
          sini, dikelompokkan per tahun dan kategori.
        </p>
      </section>
      <ArsipFilter />
    </>
  );
}
