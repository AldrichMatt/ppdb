"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

/** Jendela modal. Pasang hanya saat dibuka: {buka && <Dialog …/>}. */
export function Dialog({
  judul,
  onTutup,
  className,
  children,
}: {
  judul: ReactNode;
  onTutup: () => void;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onTutup();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] overflow-y-auto rounded-2xl bg-white p-0 text-ink backdrop:bg-brand-dark/60",
        className,
      )}
    >
      <div className="flex flex-col gap-4 p-5 md:p-6">
        <h2 id={id} className="text-lg font-semibold text-brand-dark">
          {judul}
        </h2>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

/** Pertanyaan ya/batal sebelum tindakan yang tidak bisa dibatalkan. */
export function Konfirmasi({
  judul,
  ya,
  sibuk = false,
  onYa,
  onBatal,
  children,
}: {
  judul: string;
  ya: string;
  sibuk?: boolean;
  onYa: () => void;
  onBatal: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog judul={judul} onTutup={onBatal} className="max-w-[440px]">
      <p className="text-sm leading-relaxed wrap-anywhere text-muted">
        {children}
      </p>
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" size="sm" onClick={onBatal} autoFocus>
          Batal
        </Button>
        <Button variant="danger" size="sm" disabled={sibuk} onClick={onYa}>
          {ya}
        </Button>
      </div>
    </Dialog>
  );
}
