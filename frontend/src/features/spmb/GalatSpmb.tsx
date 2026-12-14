"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { usePengaturanSpmb } from "@/services/spmb";

/** Pesan bila pengaturan SPMB gagal dimuat dari server. */
export default function GalatSpmb({ className }: { className?: string }) {
  const { galat, cobaLagi } = usePengaturanSpmb();
  if (!galat) return null;
  return (
    <Card
      className={cn(
        "flex flex-col items-center gap-3 p-8 text-center text-[15px] text-muted",
        className,
      )}
    >
      <p role="alert">{galat}</p>
      <Button variant="outline" size="sm" onClick={cobaLagi}>
        Coba lagi
      </Button>
    </Card>
  );
}
