import PencatatKunjungan from "@/components/PencatatKunjungan";

// Halaman alur SPMB memakai header ringkas (FlowHeader) dan tanpa footer.
export default function SpmbLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-mist pb-16">
      {children}
      <PencatatKunjungan />
    </div>
  );
}
