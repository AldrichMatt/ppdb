import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  alur,
  biaya,
  periodeAwal,
  skemaBayar,
  syarat,
  totalBiaya,
  type TahapSpmb,
} from "@/data/spmb";
import { AjakanSpmb, KartuPeriode, TombolDaftar } from "@/features/spmb/StatusSpmb";
import { cn } from "@/lib/cn";
import { rupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Info SPMB" };

const tahunStrip = periodeAwal.tahunAjaran.replace("/", "–");

export default function SpmbPage() {
  return (
    <>
      <section className="bg-brand-dark pola">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 px-4 py-14 md:px-8">
          <div className="flex flex-[1_1_560px] flex-col gap-3.5">
            <p className="text-[13px] font-bold tracking-[.12em] text-gold uppercase">
              Sistem Penerimaan Murid Baru
            </p>
            <h1 className="font-serif text-4xl leading-tight text-white md:text-[46px]">
              SPMB Tahun Ajaran {periodeAwal.tahunAjaran}
            </h1>
            <p className="text-[15px] font-semibold tracking-wide text-gold">
              Cerdas · Berani · Bertanggung jawab
            </p>
            <p className="text-[17px] leading-relaxed text-sage">
              Pra-pendaftaran online dibuka bulan Juli sampai September, lalu
              dilanjutkan verifikasi data di sekolah pada awal Oktober. Kuota
              kelas 1 sebanyak {periodeAwal.kuota} siswa dan pembayaran
              dilakukan langsung di sekolah.
            </p>
            <div className="mt-1.5 flex flex-wrap gap-3">
              <TombolDaftar label="Isi pra-pendaftaran" variant="gold" />
              <ButtonLink href="/ppdb/status" variant="ghostLight">
                Cek status pendaftaran
              </ButtonLink>
            </div>
          </div>
          <KartuPeriode />
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-16 md:px-8">
        <SectionTitle eyebrow="Penting">Syarat calon siswa</SectionTitle>
        <div className="mt-5.5 grid gap-4 md:grid-cols-3">
          {syarat.map((s) => (
            <Card key={s.judul} className="p-6 text-[15px] leading-relaxed">
              <h3 className="font-bold text-brand-dark">{s.judul}</h3>
              <p className="mt-1 text-muted">{s.isi}</p>
            </Card>
          ))}
        </div>
      </section>

      <section
        id="alur"
        className="mx-auto max-w-[1200px] scroll-mt-10 px-4 pt-16 md:px-8"
      >
        <SectionTitle eyebrow="Tahapan & jadwal">
          Alur SPMB {tahunStrip}
        </SectionTitle>
        <ol className="mt-6 flex flex-col gap-4">
          {alur.map((t, i) => (
            <Tahap key={t.judul} no={i + 1} tahap={t} />
          ))}
        </ol>
      </section>

      <section
        id="biaya"
        className="mx-auto max-w-[1200px] scroll-mt-10 px-4 pt-16 md:px-8"
      >
        <SectionTitle eyebrow="Pembiayaan">Biaya SPMB {tahunStrip}</SectionTitle>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {biaya.map((b) => (
            <div
              key={b.judul}
              className={cn(
                "flex flex-col rounded-2xl border p-6",
                b.utama ? "border-brand/30 bg-mint" : "border-line bg-white",
              )}
            >
              <h3 className="text-xs font-bold tracking-[.1em] text-brand uppercase">
                {b.judul}
              </h3>
              <div className="mt-1.5 text-[28px] leading-tight font-bold text-brand-dark tabular-nums">
                {rupiah(totalBiaya(b))}
              </div>
              <div className="mt-1 text-[13px] text-muted">{b.waktu}</div>
              <dl className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
                {b.rincian.map((r) => (
                  <div
                    key={r.nama}
                    className="flex items-baseline justify-between gap-3 text-sm"
                  >
                    <dt className="text-ink">
                      {r.nama}
                      {r.ket && (
                        <span className="block text-xs text-muted">
                          {r.ket}
                        </span>
                      )}
                    </dt>
                    <dd className="shrink-0 font-semibold tabular-nums">
                      {rupiah(r.nilai)}
                    </dd>
                  </div>
                ))}
              </dl>
              {b.peringatan && (
                <p className="mt-auto pt-4 text-xs font-semibold text-danger">
                  {b.peringatan}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {skemaBayar.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-dashed border-[#B9C7BE] p-5"
            >
              <span className="text-xs font-bold tracking-[.1em] text-gold-deep uppercase">
                {s.label}
              </span>
              <h3 className="mt-1 font-bold text-brand-dark">{s.judul}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.isi}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-16 md:px-8">
        <AjakanSpmb />
      </section>
    </>
  );
}

function Tahap({ no, tahap }: { no: number; tahap: TahapSpmb }) {
  return (
    <li className="relative flex gap-4 before:absolute before:top-5 before:-bottom-9 before:left-[19px] before:w-0.5 before:bg-line last:before:hidden md:gap-5 md:before:left-[27px]">
      <span className="z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white ring-4 ring-white md:size-14 md:text-lg">
        {no}
      </span>
      <Card className="flex min-w-0 flex-1 flex-col gap-2 p-5 md:flex-row md:gap-6 md:p-6">
        <div className="shrink-0 font-bold text-brand md:w-[190px]">
          {tahap.tanggal}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[17px] text-brand-dark">{tahap.judul}</h3>
            {tahap.wajib && (
              <span className="rounded-full bg-[#FBE3DF] px-2.5 py-0.5 text-xs font-bold text-danger">
                Wajib
              </span>
            )}
            {tahap.khusus && (
              <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-brand-dark">
                {tahap.khusus}
              </span>
            )}
          </div>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-[15px] leading-relaxed text-muted marker:text-brand">
            {tahap.poin.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {tahap.catatan && (
            <p className="rounded-xl bg-mist px-4 py-2.5 text-[13px] leading-relaxed text-ink">
              {tahap.catatan}
            </p>
          )}
        </div>
      </Card>
    </li>
  );
}
