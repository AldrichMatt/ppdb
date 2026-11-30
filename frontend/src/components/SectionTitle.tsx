/** Judul kecil huruf besar di atas judul bagian. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[13px] font-bold tracking-[.12em] text-brand uppercase">
      {children}
    </p>
  );
}

export default function SectionTitle({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-2 font-serif text-3xl leading-tight font-bold text-brand-dark md:text-[34px]">
        {children}
      </h2>
    </div>
  );
}
