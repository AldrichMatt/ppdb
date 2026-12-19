"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { usePengaturanSpmb } from "@/services/spmb";

/** Pesan bila pengaturan SPMB gagal dimuat atau belum pernah dibuat. */
export default function GalatSpmb({
  className,
  admin = false,
}: {
  className?: string;
  /** Di panel admin, arahkan ke halaman Pengaturan SPMB. */
  admin?: boolean;
}) {
  const { galat, belumDiatur, cobaLagi } = usePengaturanSpmb();
  if (!galat && !belumDiatur) return null;
  return (
    <Card
      className={cn(
        "flex flex-col items-center gap-3 p-8 text-center text-[15px] text-muted",
        className,
      )}
    >
      <p role={galat ? "alert" : undefined}>
        {galat ??
          (admin
            ? "Periode SPMB belum dibuat. Isi Pengaturan SPMB dulu supaya informasi tampil di website."
            : "Informasi SPMB periode ini belum diumumkan. Silakan cek kembali nanti.")}
      </p>
      {galat ? (
        <Button variant="outline" size="sm" onClick={cobaLagi}>
          Coba lagi
        </Button>
      ) : (
        admin && (
          <Link
            href="/admin/ppdb/pengaturan"
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            Buka Pengaturan SPMB →
          </Link>
        )
      )}
    </Card>
  );
}
