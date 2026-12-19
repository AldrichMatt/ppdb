import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PencatatKunjungan from "@/components/PencatatKunjungan";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main id="isi" className="flex-1 scroll-mt-24">
        {children}
      </main>
      <Footer />
      <PencatatKunjungan />
    </div>
  );
}
