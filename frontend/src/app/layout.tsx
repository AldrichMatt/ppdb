import type { Metadata } from "next";
import { Domine, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});
const domine = Domine({ subsets: ["latin"], variable: "--font-domine" });

export const metadata: Metadata = {
  title: {
    default: "SDIT Al-Hidayah Logam Bandung",
    template: "%s – SDIT Al-Hidayah",
  },
  description:
    "Situs resmi SDIT Al-Hidayah Logam Bandung: profil sekolah, berita, dan SPMB online.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${domine.variable}`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
