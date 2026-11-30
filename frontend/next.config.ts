import type { NextConfig } from "next";
import { modeScreenshot } from "./src/lib/mode";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Ikon "N" saat npm run dev ikut disembunyikan; pesan error tetap muncul.
  ...(modeScreenshot && { devIndicators: false as const }),
  redirects() {
    return [
      // Alamat di mockup
      { source: "/beranda", destination: "/", permanent: false },
      // Alamat lama: halaman kontak sekarang menyatu dengan FAQ
      { source: "/kontak", destination: "/faq#kontak", permanent: false },
    ];
  },
};

export default nextConfig;
