/**
 * Menyembunyikan penanda demo supaya hasil screenshot untuk laporan bersih.
 * Hanya mengubah tampilan: data tetap tersimpan di tempat yang sama. Diatur lewat
 * NEXT_PUBLIC_MODE_SCREENSHOT di .env.local, bawaannya mati.
 */
export const modeScreenshot =
  process.env.NEXT_PUBLIC_MODE_SCREENSHOT === "true";
