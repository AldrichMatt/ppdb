import { cn } from "@/lib/cn";

const warna = {
  // status pendaftar
  Terdaftar: "bg-info-soft text-info",
  "Formulir Lunas": "bg-warn-soft text-warn",
  "Terjadwal Tes": "bg-plan-soft text-plan",
  Diterima: "bg-ok-soft text-ok",
  "Tidak Diterima": "bg-danger-soft text-danger",
  Batal: "bg-idle-soft text-idle",
  // status konten
  Draft: "bg-idle-soft text-idle",
  Terbit: "bg-ok-soft text-ok",
  Arsip: "bg-warn-soft text-warn",
  // status akun
  Aktif: "bg-ok-soft text-ok",
  Nonaktif: "bg-idle-soft text-idle",
  // status pesan
  "Belum dibaca": "bg-info-soft text-info",
  "Sudah dibaca": "bg-idle-soft text-idle",
  "Sudah ditindaklanjuti": "bg-ok-soft text-ok",
};

export type NamaStatus = keyof typeof warna;

export default function StatusBadge({
  label,
  besar = false,
}: {
  label: NamaStatus;
  besar?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full font-bold whitespace-nowrap",
        besar ? "px-3 py-1 text-[13px]" : "px-2.5 py-0.5 text-xs",
        warna[label],
      )}
    >
      {label}
    </span>
  );
}
