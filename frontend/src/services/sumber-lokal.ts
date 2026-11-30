import { GalatData, type Sumber } from "./tipe";

// Penyimpanan di browser memakai IndexedDB, karena localStorage (sekitar 5 MB)
// tidak cukup untuk foto. Satu baris "data" = satu item milik satu koleksi.
// Baris "meta" menandai koleksi yang data awalnya sudah pernah diisi, supaya item
// contoh yang dihapus tidak muncul lagi.
const NAMA_DB = "sdit-al-hidayah";
// Naikkan bila bentuk data berubah: data lama dihapus lalu diisi data awal lagi.
const VERSI = 1;

type Baris = { koleksi: string; id: string; urut: number; item: unknown };

let koneksi: Promise<IDBDatabase> | null = null;

function buka() {
  koneksi ??= new Promise<IDBDatabase>((selesai, gagal) => {
    const minta = indexedDB.open(NAMA_DB, VERSI);
    minta.onupgradeneeded = () => {
      const db = minta.result;
      for (const s of Array.from(db.objectStoreNames)) db.deleteObjectStore(s);
      db.createObjectStore("data", { keyPath: ["koleksi", "id"] });
      db.createObjectStore("meta");
    };
    minta.onsuccess = () => {
      const db = minta.result;
      // Tab lain membawa versi baru: lepas koneksi supaya tidak menahannya.
      db.onversionchange = () => {
        db.close();
        koneksi = null;
      };
      db.onclose = () => {
        koneksi = null;
      };
      selesai(db);
    };
    minta.onerror = () => gagal(minta.error);
  }).catch((e) => {
    koneksi = null;
    throw e;
  });
  return koneksi;
}

/** Menjalankan `kerja` dalam satu transaksi; selesai setelah benar-benar tersimpan. */
async function transaksi<H>(
  kerja: (data: IDBObjectStore, meta: IDBObjectStore) => { hasil?: H },
): Promise<H | undefined> {
  const db = await buka();
  return new Promise((selesai, gagal) => {
    const tx = db.transaction(["data", "meta"], "readwrite");
    const wadah = kerja(tx.objectStore("data"), tx.objectStore("meta"));
    tx.oncomplete = () => selesai(wadah.hasil);
    tx.onerror = () => gagal(tx.error);
    tx.onabort = () => gagal(tx.error);
  });
}

// Kunci berupa [koleksi, id]; array kosong selalu lebih besar dari teks apa pun.
const rentang = (koleksi: string) =>
  IDBKeyRange.bound([koleksi], [koleksi, []]);

function galatSimpan(e: unknown) {
  if (e instanceof GalatData) return e;
  return new GalatData(
    e instanceof DOMException && e.name === "QuotaExceededError"
      ? "Penyimpanan browser penuh. Hapus beberapa foto atau reset data."
      : "Browser ini tidak mengizinkan penyimpanan, perubahan tidak tersimpan.",
  );
}

export function sumberLokal<T extends { id: string }>(
  koleksi: string,
  awal: T[],
): Sumber<T> {
  // Mengisi data awal bila koleksi ini belum pernah dibuka, lalu `lanjut`.
  // Dilakukan dalam transaksi yang sama supaya dua tab tidak mengisi dua kali.
  function siapkan(
    data: IDBObjectStore,
    meta: IDBObjectStore,
    lanjut: () => void,
  ) {
    const cek = meta.get(koleksi);
    cek.onsuccess = () => {
      if (!cek.result) {
        awal.forEach((item, urut) => {
          const baris: Baris = { koleksi, id: item.id, urut, item };
          data.put(baris);
        });
        meta.put(true, koleksi);
      }
      lanjut();
    };
  }

  return {
    async daftar() {
      try {
        const baris = await transaksi<Baris[]>((data, meta) => {
          const wadah: { hasil?: Baris[] } = {};
          siapkan(data, meta, () => {
            const ambil = data.getAll(rentang(koleksi));
            ambil.onsuccess = () => {
              wadah.hasil = ambil.result;
            };
          });
          return wadah;
        });
        return (baris ?? [])
          .sort((a, b) => a.urut - b.urut)
          .map((b) => b.item as T);
      } catch {
        // Penyimpanan diblokir: website tetap tampil dengan data awal.
        return awal;
      }
    },

    async simpan(item, baru) {
      try {
        let hilang = false;
        await transaksi((data, meta) => {
          siapkan(data, meta, () => {
            const cek = data.get([koleksi, item.id]);
            cek.onsuccess = () => {
              const lama = cek.result as Baris | undefined;
              // Sama seperti API: mengubah item yang sudah dihapus itu gagal.
              if (!baru && !lama) {
                hilang = true;
                return;
              }
              const urut = lama?.urut ?? Date.now();
              const baris: Baris = { koleksi, id: item.id, urut, item };
              data.put(baris);
            };
          });
          return {};
        });
        if (hilang)
          throw new GalatData("Data ini sudah dihapus dari tab lain.");
      } catch (e) {
        throw galatSimpan(e);
      }
      return item;
    },

    async hapus(id) {
      try {
        await transaksi((data, meta) => {
          siapkan(data, meta, () => {
            data.delete([koleksi, id]);
          });
          return {};
        });
      } catch (e) {
        throw galatSimpan(e);
      }
    },
  };
}

/** Menghapus semua data di browser ini; data awal terisi lagi saat dibaca. */
export async function kosongkanLokal() {
  try {
    await transaksi((data, meta) => {
      data.clear();
      meta.clear();
      return {};
    });
  } catch (e) {
    throw galatSimpan(e);
  }
}
