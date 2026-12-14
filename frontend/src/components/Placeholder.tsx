import { Foto } from "./Icons";
import { cn } from "@/lib/cn";

/**
 * Tempat foto. Selama `src` belum diisi, yang tampil adalah kotak bergaris
 * dengan label. `src` boleh data URL (foto lokal), alamat dari API, atau
 * "/images/kelas.jpg".
 */
export default function Placeholder({
  label,
  src,
  gelap = false,
  ikon = true,
  className,
}: {
  label: string;
  src?: string;
  gelap?: boolean;
  ikon?: boolean;
  className?: string;
}) {
  if (src) {
    return (
      <div className={cn("overflow-hidden", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL dan alamat API tidak bisa lewat next/image */}
        <img
          src={src}
          alt={label}
          className="block size-full object-cover"
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-3 text-center text-[13px] font-semibold",
        gelap ? "ph-dark" : "ph",
        className,
      )}
    >
      {ikon && <Foto size={22} className="opacity-60" />}
      <span>{label}</span>
    </div>
  );
}
