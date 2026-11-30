"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { catatLog } from "@/services/data";

// SEMENTARA: belum ada pemeriksaan akun. Isian apa pun langsung masuk ke panel.
// Ganti kirim() dengan pemanggilan API login saat backend siap.
export default function LoginForm() {
  const router = useRouter();
  const [galat, setGalat] = useState<{ user?: string; sandi?: string }>({});

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const salah: typeof galat = {};
    if (!data.get("username")) salah.user = "Username wajib diisi.";
    if (!data.get("password")) salah.sandi = "Kata sandi wajib diisi.";
    setGalat(salah);
    if (!salah.user && !salah.sandi) {
      e.currentTarget.reset();
      void catatLog("Login", "Masuk ke panel admin (mode demo)");
      router.push("/admin");
    }
  }

  return (
    <form
      noValidate
      onSubmit={kirim}
      className="flex w-full flex-col gap-4 rounded-[20px] bg-white p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]"
    >
      <h1 className="text-[22px] text-brand-dark">Masuk</h1>
      <Field id="username" label="Username" galat={galat.user}>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          galat={!!galat.user}
        />
      </Field>
      <Field id="password" label="Kata sandi" galat={galat.sandi}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          galat={!!galat.sandi}
        />
      </Field>
      <Button type="submit" className="min-h-[52px]">
        Masuk
      </Button>
      <p className="text-[13px] leading-normal text-muted">
        Sesi berakhir otomatis setelah 60 menit tanpa aktivitas. Lupa kata
        sandi? Hubungi admin utama sekolah.
      </p>
    </form>
  );
}
