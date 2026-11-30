import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
