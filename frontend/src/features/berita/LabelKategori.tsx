/** Label kategori berita. Tidak ditampilkan bila kategorinya tidak diketahui. */
export function LabelKategori({ children }: { children: string }) {
  if (!children.trim()) return null;
  return (
    <span className="self-start rounded-full bg-ok-soft px-2.5 py-1 text-xs font-bold text-ok">
      {children}
    </span>
  );
}
