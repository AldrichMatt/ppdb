"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check } from "@/components/Icons";

const ToastContext = createContext<(pesan: string) => void>(() => {});

/** Menampilkan pemberitahuan singkat di pojok bawah: toast("Tersimpan"). */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [pesan, setPesan] = useState<{ id: number; teks: string } | null>(null);
  const urut = useRef(0);
  const tampil = useCallback((teks: string) => {
    urut.current += 1;
    setPesan({ id: urut.current, teks });
  }, []);

  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), 4000);
    return () => clearTimeout(t);
  }, [pesan]);

  return (
    <ToastContext value={tampil}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center md:inset-x-auto md:right-6"
      >
        {pesan && (
          <div
            key={pesan.id}
            className="flex max-w-md animate-muncul items-start gap-2.5 rounded-xl bg-brand-dark px-4 py-3 text-sm leading-normal text-white shadow-lg"
          >
            <span className="mt-0.5 text-gold">
              <Check size={18} />
            </span>
            {pesan.teks}
          </div>
        )}
      </div>
    </ToastContext>
  );
}
