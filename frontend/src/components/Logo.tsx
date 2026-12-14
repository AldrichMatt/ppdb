import Image from "next/image";
import logo from "../../public/images/logo.png";

export default function Logo({ tinggi = 44 }: { tinggi?: number }) {
  return (
    <Image
      src={logo}
      alt="Logo SDIT Al-Hidayah"
      className="block w-auto"
      style={{ height: tinggi }}
      loading="eager"
      unoptimized
    />
  );
}

/** Logo di atas kotak putih, untuk latar hijau tua. */
export function LogoKotak({ ukuran = 36 }: { ukuran?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-xl bg-white px-1.5"
      style={{ height: ukuran, minWidth: ukuran }}
    >
      <Logo tinggi={ukuran * 0.72} />
    </span>
  );
}
