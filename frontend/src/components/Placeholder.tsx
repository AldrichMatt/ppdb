import Image from "next/image";
import { Foto } from "./Icons";
import { cn } from "@/lib/cn";

/**
 * Tempat foto. Selama `src` belum diisi, yang tampil adalah kotak bergaris
 * dengan label. Isi `src` (mis. "/images/kelas.jpg") untuk menampilkan foto.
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
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={src}
          alt={label}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-top"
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
