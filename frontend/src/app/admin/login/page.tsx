import type { Metadata } from "next";
import { LogoKotak } from "@/components/Logo";
import LoginForm from "@/features/admin/LoginForm";

export const metadata: Metadata = {
  title: "Masuk panel admin",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-dark px-5 py-10 pola">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-5">
        <div className="flex items-center gap-3">
          <LogoKotak ukuran={48} />
          <div>
            <div className="font-serif text-xl font-bold text-white">
              Panel Admin
            </div>
            <div className="text-[13px] text-sage-dim">SDIT Al-Hidayah</div>
          </div>
        </div>
        <LoginForm />
        <p className="text-center text-xs text-sage-dim">
          Halaman ini tidak ditautkan dari website publik.
        </p>
      </div>
    </main>
  );
}
