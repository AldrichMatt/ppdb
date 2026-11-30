import Link from "next/link";
import Placeholder from "@/components/Placeholder";
import SectionTitle from "@/components/SectionTitle";
import { ButtonLink } from "@/components/ui/Button";
import { alasan, banner, sambutan } from "@/data/beranda";
import { faq } from "@/data/faq";
import { berita } from "@/data/konten";
import AlasanCard from "@/features/beranda/AlasanCard";
import { LabelKategori } from "@/features/berita/LabelKategori";
import { AjakanBeranda } from "@/features/spmb/StatusSpmb";

export default function BerandaPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-dark">
        {/* Latar: pola + gradasi. Foto kegiatan bisa dipasang di belakang gradasi. */}
        <div aria-hidden="true" className="absolute inset-0 -z-20 pola" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-brand-dark/95 via-brand-dark/60 to-brand-dark/10"
        />
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 px-4 py-16 md:gap-12 md:px-8 md:py-[76px]">
          <div className="flex flex-[1_1_480px] flex-col gap-5">
            <p className="text-[13px] font-bold tracking-[.14em] text-gold uppercase">
              {banner.tagline}
            </p>
            <h1 className="font-serif text-[34px] leading-tight font-bold text-white md:text-[46px]">
              {banner.judul}
            </h1>
            <p className="max-w-[560px] text-lg leading-relaxed text-sage">
              {banner.deskripsi}
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <ButtonLink href="/profil" variant="gold">
                Kenali sekolah kami
              </ButtonLink>
              <ButtonLink href="/ppdb" variant="ghostLight">
                Info SPMB
              </ButtonLink>
            </div>
          </div>
          <Placeholder
            label="[Foto kegiatan siswa]"
            gelap
            className="h-64 w-full min-w-0 flex-[1_1_420px] rounded-[20px] shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/15 md:h-[400px]"
          />
        </div>
      </section>

      <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-4 pt-20 md:px-8">
        <Placeholder
          label="[Foto kepala sekolah]"
          className="h-[340px] flex-[0_1_300px] rounded-[20px] max-sm:basis-full"
        />
        <div className="flex flex-[1_1_480px] flex-col gap-3.5">
          <SectionTitle eyebrow="Ringkasan profil">
            {sambutan.judul}
          </SectionTitle>
          <p className="text-[17px] leading-relaxed whitespace-pre-line text-muted">
            {sambutan.isi}
          </p>
          <p className="font-bold text-brand-dark">{sambutan.nama}</p>
          <div className="flex flex-wrap gap-5">
            <Link
              href="/profil"
              className="text-[15px] font-semibold underline-offset-4 hover:underline"
            >
              Visi misi & profil lengkap →
            </Link>
            <Link
              href="/profil#fasilitas"
              className="text-[15px] font-semibold underline-offset-4 hover:underline"
            >
              Lihat fasilitas →
            </Link>
          </div>
        </div>
      </section>

      <section
        id="mengapa"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-20 md:px-8"
      >
        <SectionTitle eyebrow="Mengapa kami">
          Mengapa Memilih SDIT Al-Hidayah Logam?
        </SectionTitle>
        <div className="mt-7 grid items-start gap-5 md:grid-cols-2">
          {alasan.map((a) => (
            <AlasanCard key={a.no} alasan={a} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-20 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle eyebrow="Kabar sekolah">Berita terbaru</SectionTitle>
          <Link
            href="/berita"
            className="text-[15px] font-semibold underline-offset-4 hover:underline"
          >
            Lihat semua berita →
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {berita.map((b) => (
            <Link
              key={b.id}
              href="/berita"
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white no-underline kartu-hover"
            >
              <Placeholder label="[Foto berita]" className="h-[190px] w-full" />
              <div className="flex flex-col gap-2 p-5">
                <LabelKategori>{b.kategori}</LabelKategori>
                <h3 className="text-lg leading-snug text-brand-dark">
                  {b.judul}
                </h3>
                <span className="text-[13px] text-muted">{b.tanggal}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-20 md:px-8">
        <SectionTitle eyebrow="Pertanyaan umum">
          Sering ditanyakan orang tua
        </SectionTitle>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {faq.slice(0, 3).map((f) => (
            <Link
              key={f.tanya}
              href="/faq"
              className="flex justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4.5 font-semibold text-brand-dark no-underline kartu-hover"
            >
              {f.tanya}
              <span aria-hidden="true" className="text-brand">
                →
              </span>
            </Link>
          ))}
        </div>
        <Link
          href="/faq"
          className="mt-4 inline-block text-[15px] font-semibold underline-offset-4 hover:underline"
        >
          Lihat semua FAQ →
        </Link>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-20 md:px-8">
        <AjakanBeranda />
      </section>
    </>
  );
}
