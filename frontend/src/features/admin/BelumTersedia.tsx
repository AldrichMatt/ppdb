import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/**
 * Pemberitahuan untuk fitur yang datanya belum bisa diambil: endpoint belum ada
 * di backend (belumAda) atau permintaan gagal.
 */
export default function BelumTersedia({
  judul,
  pesan,
  belumAda,
  cobaLagi,
  className,
}: {
  judul: string;
  pesan?: string;
  belumAda: boolean;
  cobaLagi?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAC9A0] bg-[#FFFBF4] px-5 py-4 text-sm",
        className,
      )}
    >
      <div className="min-w-0 flex-[1_1_320px]">
        <b className="text-warn">
          {judul} {belumAda ? "belum tersedia." : "gagal dimuat."}
        </b>{" "}
        <span className="text-muted">
          {belumAda
            ? "Server backend belum menyediakan data ini. Angka akan muncul otomatis setelah tersedia."
            : pesan}
        </span>
      </div>
      {!belumAda && cobaLagi && (
        <Button variant="outline" size="sm" onClick={cobaLagi}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}
