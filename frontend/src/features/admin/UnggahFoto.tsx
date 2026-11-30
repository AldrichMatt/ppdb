"use client";

import { useState, type ChangeEvent } from "react";
import Placeholder from "@/components/Placeholder";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import {
  bacaFoto,
  MAKS_MB,
  POSISI_AWAL,
  potongFoto,
  TIPE_FOTO,
} from "@/services/foto";
import { pesanGalat, type FotoKonten, type PosisiFoto } from "@/services/tipe";
import EditorFoto from "./EditorFoto";

/** Memilih, mengatur posisi, dan menghapus foto. Tersimpan saat form disimpan. */
export default function UnggahFoto({
  label,
  rasio,
  placeholder,
  foto,
  onUbah,
}: {
  label: string;
  rasio: number;
  placeholder: string;
  foto: FotoKonten | null;
  onUbah: (foto: FotoKonten | null) => void;
}) {
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [edit, setEdit] = useState<{ src: string; posisi: PosisiFoto } | null>(
    null,
  );

  async function pilih(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setGalat("");
    setMemuat(true);
    try {
      setEdit({ src: await bacaFoto(file), posisi: POSISI_AWAL });
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setMemuat(false);
      input.value = ""; // supaya file yang sama bisa dipilih lagi
    }
  }

  async function pakai(asli: string, posisi: PosisiFoto) {
    setEdit(null);
    setGalat("");
    setMemuat(true);
    try {
      onUbah({ src: await potongFoto(asli, posisi, rasio), asli, posisi });
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setMemuat(false);
    }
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
          <Placeholder
            label={foto ? "Pratinjau foto" : placeholder}
            src={foto?.src}
            className="size-full"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!foto || memuat}
            title={foto ? undefined : "Pilih foto dulu"}
            onClick={() =>
              foto &&
              setEdit({
                src: foto.asli ?? foto.src,
                posisi: (foto.asli && foto.posisi) || POSISI_AWAL,
              })
            }
          >
            ✎ Atur posisi & ukuran
          </Button>
          {foto && (
            <Button
              variant="danger"
              size="sm"
              disabled={memuat}
              onClick={() => onUbah(null)}
            >
              Hapus foto
            </Button>
          )}
          {memuat && (
            <span role="status" className="self-center text-[13px] text-muted">
              Memproses foto…
            </span>
          )}
        </div>
        <input
          id="konten-foto"
          type="file"
          accept={TIPE_FOTO.join(",")}
          disabled={memuat}
          onChange={pilih}
          className="block w-full cursor-pointer rounded-xl border-[1.5px] border-dashed border-[#9FB3A8] bg-[#FAFCFA] p-3 text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:bg-mint file:px-3 file:py-1.5 file:text-[13px] file:font-semibold file:text-brand"
        />
      </div>

      {edit && (
        <EditorFoto
          url={edit.src}
          rasio={rasio}
          awal={edit.posisi}
          onTutup={() => setEdit(null)}
          onSimpan={(p) => pakai(edit.src, p)}
        />
      )}
    </Field>
  );
}
