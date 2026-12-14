// Tautan dari admin hanya diterima bila menuju situs yang diharapkan, karena
// ditampilkan di halaman publik (iframe dan tombol).

function bacaUrl(teks: string) {
  try {
    const url = new URL(teks.trim());
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** Tautan Google Form yang bisa disematkan, atau null bila tidak sah. */
export function tautanForm(teks: string) {
  const url = bacaUrl(teks);
  if (
    url?.hostname !== "docs.google.com" ||
    !/^\/forms\/d\/e\/[\w-]+\/viewform$/.test(url.pathname)
  )
    return null;
  return `${url.origin}${url.pathname}?embedded=true`;
}

/** Tautan undangan grup WhatsApp; boleh kosong. null bila tidak sah. */
export function tautanGrupWa(teks: string) {
  if (!teks.trim()) return "";
  const url = bacaUrl(teks);
  return url?.hostname === "chat.whatsapp.com" && url.pathname.length > 1
    ? url.href
    : null;
}
