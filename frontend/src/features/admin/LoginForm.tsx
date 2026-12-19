"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { masuk, useSesi } from "@/services/sesi";
import { pesanGalat } from "@/services/tipe";

/** Halaman tujuan setelah masuk; hanya alamat di dalam panel admin. */
function tujuan() {
  const lanjut = new URLSearchParams(window.location.search).get("lanjut");
  return lanjut?.startsWith("/admin") && !lanjut.startsWith("/admin/login")
    ? lanjut
    : "/admin";
}

export default function LoginForm() {
  const router = useRouter();
  const { status } = useSesi();
  const [galat, setGalat] = useState<{ user?: string; sandi?: string }>({});
  const [ditolak, setDitolak] = useState("");
  const [sibuk, setSibuk] = useState(false);

  // Sudah masuk (mis. dari tab lain): langsung ke panel.
  useEffect(() => {
    if (status === "masuk") router.replace(tujuan());
  }, [status, router]);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sibuk) return;
    const data = new FormData(e.currentTarget);
    const username = String(data.get("username") ?? "").trim();
    const sandi = String(data.get("password") ?? "");
    const salah: typeof galat = {};
    if (!username) salah.user = "Username wajib diisi.";
    if (!sandi) salah.sandi = "Kata sandi wajib diisi.";
    setGalat(salah);
    setDitolak("");
    if (salah.user || salah.sandi) return;

    setSibuk(true);
    try {
      await masuk(username, sandi);
      router.replace(tujuan());
    } catch (err) {
      setDitolak(pesanGalat(err));
      setSibuk(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={kirim}
      className="flex w-full flex-col gap-4 rounded-[20px] bg-white p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]"
    >
      <h1 className="text-[22px] text-brand-dark">Masuk</h1>
      {ditolak && (
        <p
          role="alert"
          className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
        >
          {ditolak}
        </p>
      )}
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
      <Button type="submit" disabled={sibuk} className="min-h-[52px]">
        {sibuk ? "Memeriksa…" : "Masuk"}
      </Button>
      <p className="text-[13px] leading-normal text-muted">
        Sesi berakhir otomatis setelah 60 menit tanpa aktivitas. Lupa kata
        sandi? Hubungi admin utama sekolah.
      </p>
    </form>
  );
}
