"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Placeholder from "@/components/Placeholder";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import EditorFoto, { POSISI_AWAL, gayaFoto, type PosisiFoto } from "./EditorFoto";

const MAKS_MB = 5;
const TIPE = ["image/jpeg", "image/png", "image/webp"];

export default function UnggahFoto({
  label,
  rasio,
  placeholder,
}: {
  label: string;
  rasio: number;
  placeholder: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [galat, setGalat] = useState("");
  const [posisi, setPosisi] = useState<PosisiFoto>(POSISI_AWAL);
  const [edit, setEdit] = useState(false);

  // Bebaskan memori pratinjau saat foto diganti atau form ditutup.
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  function pilih(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!TIPE.includes(file.type) || file.size > MAKS_MB * 1024 * 1024) {
      setGalat(`Pilih foto JPG, PNG, atau WebP maksimal ${MAKS_MB} MB.`);
      e.target.value = "";
      return;
    }
    setGalat("");
    setUrl(URL.createObjectURL(file));
    setPosisi(POSISI_AWAL);
    setEdit(true);
  }

  return (
    <Field
      id="konten-foto"
      label={label}
      galat={galat}
      petunjuk={`JPG, PNG, atau WebP maks. ${MAKS_MB} MB · setelah memilih foto, atur posisi & zoom-nya · otomatis dikompres`}
    >
      <div className="flex flex-col gap-2">
        <div
          className="w-full overflow-hidden rounded-xl border border-line bg-mist"
          style={{ aspectRatio: rasio, maxWidth: rasio < 1 ? 220 : 384 }}
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- pratinjau file lokal (blob)
            <img
              src={url}
              alt="Pratinjau foto"
              className="size-full object-cover"
              style={gayaFoto(posisi)}
            />
          ) : (
            <Placeholder label={placeholder} className="size-full" />
          )}
        </div>
        <div>
          <Button
            variant="outline"
            size="sm"
            disabled={!url}
            title={url ? undefined : "Pilih foto dulu"}
            onClick={() => setEdit(true)}
          >
            ✎ Atur posisi & ukuran
          </Button>
        </div>
        <input
          id="konten-foto"
          type="file"
          accept={TIPE.join(",")}
          onChange={pilih}
          className="block w-full cursor-pointer rounded-xl border-[1.5px] border-dashed border-[#9FB3A8] bg-[#FAFCFA] p-3 text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:bg-mint file:px-3 file:py-1.5 file:text-[13px] file:font-semibold file:text-brand"
        />
      </div>

      {edit && url && (
        <EditorFoto
          url={url}
          rasio={rasio}
          awal={posisi}
          onTutup={() => setEdit(false)}
          onSimpan={(p) => {
            setPosisi(p);
            setEdit(false);
          }}
        />
      )}
    </Field>
  );
}
