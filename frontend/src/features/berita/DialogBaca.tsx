"use client";

import Placeholder from "@/components/Placeholder";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { Konten } from "@/services/tipe";

/** Isi lengkap satu berita atau arsip. */
export default function DialogBaca({
  konten,
  ket,
  onTutup,
}: {
  konten: Konten;
  ket: string;
  onTutup: () => void;
}) {
  return (
    <Dialog judul={konten.judul} onTutup={onTutup} className="max-w-[680px]">
      <p className="-mt-3 text-[13px] text-muted">{ket}</p>
      {konten.foto && (
        <Placeholder
          label={konten.judul}
          src={konten.foto.src}
          className="w-full shrink-0 rounded-xl"
        />
      )}
      {konten.isi && (
        <p className="text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line">
          {konten.isi}
        </p>
      )}
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={onTutup} autoFocus>
          Tutup
        </Button>
      </div>
    </Dialog>
  );
}
