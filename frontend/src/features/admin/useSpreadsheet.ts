"use client";

import { useEffect, useState } from "react";

// SEMENTARA: meniru data Spreadsheet yang dimuat belakangan supaya halaman cepat
// terbuka. Saat backend siap, ganti setTimeout dengan fetch ke API.
const JEDA = 700;

/** Status sinkronisasi data Spreadsheet dan teks "… yang lalu". */
export function useSpreadsheet() {
  const [memuat, setMemuat] = useState(true);
  const [putaran, setPutaran] = useState(0);
  const [detik, setDetik] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setMemuat(false);
      setDetik(1);
    }, JEDA);
    return () => clearTimeout(t);
  }, [putaran]);

  useEffect(() => {
    if (memuat) return;
    const t = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, [memuat]);

  return {
    memuat,
    waktu:
      detik < 60
        ? `${detik} detik yang lalu`
        : `${Math.floor(detik / 60)} menit yang lalu`,
    sinkronkan() {
      setMemuat(true);
      setPutaran((p) => p + 1);
    },
  };
}
