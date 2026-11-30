import Link from "next/link";
import Logo from "./Logo";
import { sekolah } from "@/data/sekolah";

/** Header ringkas untuk halaman alur SPMB (daftar, cek status, selesai). */
export default function FlowHeader({
  label,
  labelHp = label,
}: {
  label: string;
  labelHp?: string;
}) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3.5 md:px-6">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <Logo tinggi={40} />
          <span className="font-serif text-[17px] font-bold whitespace-nowrap text-brand-dark">
            {sekolah.nama}
          </span>
        </Link>
        <Link
          href="/ppdb"
          className="inline-flex min-h-11 items-center text-right text-[15px] font-semibold"
        >
          <span className="sm:hidden">{labelHp}</span>
          <span className="hidden sm:inline">{label}</span>
        </Link>
      </div>
    </header>
  );
}
