"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { tanggalPanjang } from "@/lib/format";
import { usePengaturanSpmb, useSpmbDibuka } from "@/services/spmb";

// Bagian halaman publik yang berubah mengikuti status SPMB (dibuka/ditutup).

export function TombolDaftar({
  label,
  variant,
}: {
  label: string;
  variant: "gold" | "dark";
}) {
  const dibuka = useSpmbDibuka();
  return (
    <ButtonLink href="/ppdb/daftar" variant={variant} mati={!dibuka}>
      {label}
    </ButtonLink>
  );
}

/** Kartu "Status periode" di bagian atas halaman Info SPMB. */
export function KartuPeriode() {
  const dibuka = useSpmbDibuka();
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  const tanpaJadwal = belumDiatur || !!galat || !p.buka || !p.tutup;
  return (
    <Card
      className={cn(
        "flex flex-[0_1_340px] flex-col gap-2.5 p-6 max-sm:basis-full",
        memuat && !belumDiatur && !galat && "*:invisible",
      )}
    >
      <div className="text-[13px] font-bold text-muted">STATUS PERIODE</div>
      <div
        className={`text-[22px] font-bold ${dibuka ? "text-ok" : "text-danger"}`}
      >
        {dibuka ? "Pendaftaran dibuka" : "Pendaftaran ditutup"}
      </div>
      <div className="text-sm leading-relaxed text-muted">
        {tanpaJadwal ? (
          "Jadwal periode berikutnya belum diumumkan."
        ) : (
          <>
            Pendaftaran online: {tanggalPanjang(p.buka)} –{" "}
            {tanggalPanjang(p.tutup)}
            <br />
            Kuota: {p.kuota} siswa
          </>
        )}
      </div>
    </Card>
  );
}

/** Kotak emas di bagian bawah Beranda. */
export function AjakanBeranda() {
  const dibuka = useSpmbDibuka();
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  return (
    <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-gold p-8 md:p-11">
      <div
        className={cn(
          "flex-[1_1_480px]",
          memuat && !belumDiatur && !galat && "invisible",
        )}
      >
        <h2 className="font-serif text-2xl text-brand-dark md:text-[32px] md:leading-tight">
          Pra-pendaftaran SPMB dibuka setiap Juli–September
        </h2>
        <p className="mt-2 text-[17px] text-gold-ink">
          {dibuka
            ? `Pendaftaran sedang dibuka sampai ${tanggalPanjang(p.tutup)}. Isi formulir online dari HP, lalu datang ke sekolah untuk verifikasi data.`
            : "Pendaftaran belum dibuka. Syarat, tahapan, dan rincian biaya sudah bisa dibaca sekarang."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <TombolDaftar label="Daftar SPMB" variant="dark" />
        <ButtonLink href="/ppdb" variant="outlineDark">
          Info & biaya
        </ButtonLink>
        <ButtonLink href="/ppdb/status" variant="outlineDark">
          Cek status
        </ButtonLink>
      </div>
    </div>
  );
}

/** Kotak emas di bagian bawah halaman Info SPMB. */
export function AjakanSpmb() {
  const dibuka = useSpmbDibuka();
  const { pengaturan: p, memuat, galat, belumDiatur } = usePengaturanSpmb();
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-gold p-8 md:p-10">
      <div
        className={cn(
          "flex-[1_1_460px]",
          memuat && !belumDiatur && !galat && "invisible",
        )}
      >
        <h2 className="font-serif text-[28px] leading-tight text-brand-dark">
          {dibuka ? "Pendaftaran sudah dibuka" : "Pendaftaran belum dibuka"}
        </h2>
        <p className="mt-1.5 text-gold-ink">
          {dibuka
            ? `Isi formulir pra-pendaftaran online paling lambat ${tanggalPanjang(p.tutup)}.`
            : "Tombol daftar aktif saat periode pra-pendaftaran SPMB dibuka (Juli–September)."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <TombolDaftar label="Isi formulir" variant="dark" />
        <ButtonLink href="/faq#kontak" variant="outlineDark">
          Tanya Humas
        </ButtonLink>
      </div>
    </div>
  );
}
