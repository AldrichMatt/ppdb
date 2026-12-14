"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Putar } from "@/components/Icons";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { POSISI_AWAL, rapikanPosisi, ukuranFoto } from "@/services/foto";
import type { PosisiFoto } from "@/services/tipe";

const ZOOM_MAKS = 3;

/** Gaya foto di dalam bingkai; hitungannya sama dengan potongFoto(). */
function gayaFoto(
  p: PosisiFoto,
  rasioFoto: number,
  rasio: number,
): CSSProperties {
  const u = ukuranFoto(rasioFoto, rasio, p.putar);
  return {
    position: "absolute",
    left: `${50 + p.x}%`,
    top: `${50 + p.y}%`,
    maxWidth: "none",
    // Saat diputar 90°, lebar elemen menjadi tinggi yang terlihat.
    width: `${u.tegak ? u.lebar : u.tinggi / rasio}%`,
    height: `${u.tegak ? u.tinggi : u.lebar * rasio}%`,
    transform: `translate(-50%, -50%) rotate(${p.putar}deg) scale(${p.zoom})`,
  };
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
  const [rasioFoto, setRasioFoto] = useState<number | null>(null);
  const bingkai = useRef<HTMLDivElement>(null);
  const geser = useRef<{ x: number; y: number; mulai: PosisiFoto } | null>(
    null,
  );
  const rapikan = (n: PosisiFoto) => rapikanPosisi(n, rasioFoto ?? rasio, rasio);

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

  return (
    <Dialog
      judul="Atur posisi & ukuran foto"
      onTutup={onTutup}
      className="max-w-[560px]"
    >
      <p className="-mt-3 text-[13px] text-muted">
        Geser foto, atur zoom, atau putar sampai pas di dalam bingkai.
      </p>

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
        className="relative mx-auto w-full cursor-grab touch-none overflow-hidden rounded-xl bg-line-soft select-none active:cursor-grabbing"
        style={{ aspectRatio: rasio, maxWidth: `calc(50vh * ${rasio})` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau file lokal */}
        <img
          src={url}
          alt="Foto yang sedang diatur"
          draggable={false}
          onLoad={(e) =>
            setRasioFoto(
              e.currentTarget.naturalWidth / e.currentTarget.naturalHeight,
            )
          }
          style={
            rasioFoto
              ? gayaFoto(p, rasioFoto, rasio)
              : { position: "absolute", visibility: "hidden" }
          }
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
          className="min-w-0 flex-1 accent-brand"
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
            onClick={() => setP(rapikan({ ...p, putar: (p.putar + 90) % 360 }))}
          >
            <Putar size={15} /> Putar 90°
          </Button>
          <Button variant="outline" size="sm" onClick={() => setP(POSISI_AWAL)}>
            Reset
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onTutup}>
            Batal
          </Button>
          <Button
            size="sm"
            disabled={rasioFoto === null}
            onClick={() => onSimpan(p)}
          >
            Pakai foto
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
