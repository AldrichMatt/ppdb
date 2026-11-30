"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { Putar } from "@/components/Icons";
import { Button } from "@/components/ui/Button";

// x dan y dalam persen lebar/tinggi bingkai, putar dalam derajat.
export type PosisiFoto = { zoom: number; x: number; y: number; putar: number };

export const POSISI_AWAL: PosisiFoto = { zoom: 1, x: 0, y: 0, putar: 0 };

export const gayaFoto = (p: PosisiFoto): CSSProperties => ({
  transform: `translate(${p.x}%, ${p.y}%) scale(${p.zoom}) rotate(${p.putar}deg)`,
});

const ZOOM_MAKS = 3;
const jepit = (n: number, batas: number) =>
  Math.max(-batas, Math.min(batas, n));

/** Batasi geseran supaya foto tidak keluar dari bingkai terlalu jauh. */
function rapikan(p: PosisiFoto): PosisiFoto {
  const batas = 50 * p.zoom;
  return { ...p, x: jepit(p.x, batas), y: jepit(p.y, batas) };
}

export default function EditorFoto({
  url,
  rasio,
  awal,
  onSimpan,
  onTutup,
}: {
  url: string;
  rasio: number;
  awal: PosisiFoto;
  onSimpan: (p: PosisiFoto) => void;
  onTutup: () => void;
}) {
  const [p, setP] = useState(awal);
  const dialog = useRef<HTMLDialogElement>(null);
  const bingkai = useRef<HTMLDivElement>(null);
  const geser = useRef<{ x: number; y: number; mulai: PosisiFoto } | null>(
    null,
  );

  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  function mulaiGeser(e: PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    geser.current = { x: e.clientX, y: e.clientY, mulai: p };
  }

  function saatGeser(e: PointerEvent) {
    const g = geser.current;
    const b = bingkai.current?.getBoundingClientRect();
    if (!g || !b) return;
    setP(
      rapikan({
        ...g.mulai,
        x: g.mulai.x + ((e.clientX - g.x) / b.width) * 100,
        y: g.mulai.y + ((e.clientY - g.y) / b.height) * 100,
      }),
    );
  }

  function tombolPanah(e: KeyboardEvent) {
    const arah: Record<string, [number, number]> = {
      ArrowLeft: [-2, 0],
      ArrowRight: [2, 0],
      ArrowUp: [0, -2],
      ArrowDown: [0, 2],
    };
    const a = arah[e.key];
    if (!a) return;
    e.preventDefault();
    setP((l) => rapikan({ ...l, x: l.x + a[0], y: l.y + a[1] }));
  }

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby="judul-editor-foto"
      onCancel={(e) => {
        e.preventDefault();
        onTutup();
      }}
      className="m-auto w-[min(560px,calc(100vw-32px))] rounded-2xl bg-white p-0 text-ink backdrop:bg-brand-dark/60"
    >
      <div className="flex flex-col gap-4 p-5 md:p-6">
        <div>
          <h2
            id="judul-editor-foto"
            className="text-lg font-semibold text-brand-dark"
          >
            Atur posisi & ukuran foto
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">
            Geser foto, atur zoom, atau putar sampai pas di dalam bingkai.
          </p>
        </div>

        <div
          ref={bingkai}
          tabIndex={0}
          role="application"
          aria-label="Area geser foto. Gunakan tombol panah untuk menggeser."
          onPointerDown={mulaiGeser}
          onPointerMove={saatGeser}
          onPointerUp={() => (geser.current = null)}
          onPointerCancel={() => (geser.current = null)}
          onKeyDown={tombolPanah}
          className="relative mx-auto max-h-[50vh] w-full cursor-grab touch-none overflow-hidden rounded-xl bg-line-soft select-none active:cursor-grabbing"
          style={{
            aspectRatio: rasio,
            maxWidth: rasio < 1 ? `calc(50vh * ${rasio})` : undefined,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau file lokal (blob) */}
          <img
            src={url}
            alt="Foto yang sedang diatur"
            draggable={false}
            className="size-full object-cover"
            style={gayaFoto(p)}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
          >
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="border border-white/25" />
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 text-sm font-semibold text-brand-dark">
          Zoom
          <input
            type="range"
            min={1}
            max={ZOOM_MAKS}
            step={0.01}
            value={p.zoom}
            onChange={(e) =>
              setP(rapikan({ ...p, zoom: Number(e.target.value) }))
            }
            className="flex-1 accent-brand"
          />
          <span className="w-12 text-right text-[13px] font-semibold text-muted tabular-nums">
            {Math.round(p.zoom * 100)}%
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line-soft pt-4">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setP({ ...p, putar: (p.putar + 90) % 360 })}
            >
              <Putar size={15} /> Putar 90°
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setP(POSISI_AWAL)}
            >
              Reset
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onTutup}>
              Batal
            </Button>
            <Button size="sm" onClick={() => onSimpan(p)}>
              Pakai foto
            </Button>
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
