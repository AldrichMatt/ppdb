// Menggabungkan nama kelas, nilai kosong diabaikan.
export function cn(...kelas: (string | false | null | undefined)[]) {
  return kelas.filter(Boolean).join(" ");
}
