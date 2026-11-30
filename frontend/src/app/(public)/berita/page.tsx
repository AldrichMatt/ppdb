import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/SectionTitle";
import BeritaTabs from "@/features/berita/BeritaTabs";

export const metadata: Metadata = { title: "Berita & galeri" };

export default function BeritaPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>Kabar sekolah</Eyebrow>
          <h1 className="mt-2 font-serif text-4xl text-brand-dark">
            Berita & pengumuman
          </h1>
        </div>
        <Link
          href="/arsip"
          className="text-[15px] font-semibold underline-offset-4 hover:underline"
        >
          Lihat konten lama di Arsip →
        </Link>
      </div>
      <BeritaTabs />
    </section>
  );
}
