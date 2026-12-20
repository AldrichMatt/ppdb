# Panduan QA (frontend tersambung ke backend)

Frontend sekarang **selalu** membaca dan menyimpan data lewat API backend Django.
Penyimpanan lokal di browser (IndexedDB), data contoh, bar "Mode demo", dan mode
screenshot sudah dihapus. Kalau backend mati atau belum menyediakan sebuah data,
halaman menampilkan pesan, bukan data palsu.

## Menjalankan

1. Jalankan backend (lihat `backend/README.md`), misalnya di `http://localhost:8000`.
2. Buat `frontend/.env.local` (tidak ikut ke git) berisi:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

   Hapus baris `NEXT_PUBLIC_MODE_SCREENSHOT` lama bila masih ada.

3. Jalankan frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Buka `http://localhost:3000`. Panel admin ada di `/admin/login`.

`NEXT_PUBLIC_API_URL` dibaca saat build. Setelah mengubahnya, hentikan lalu
jalankan ulang `npm run dev` (untuk produksi: `npm run build` lagi).

Asal frontend (mis. `http://localhost:3000`) harus terdaftar di
`CORS_ALLOWED_ORIGINS` backend.

## Akun

Akun dibuat di backend atau oleh admin lain lewat menu **Akun & log**. Minta tim
backend membuatkan akun ber-peran `admin` untuk QA. Jangan memakai kata sandi
pribadi.

- Sesi login berakhir setelah 60 menit tanpa aktivitas, atau saat refresh token
  backend (1 hari) habis. Token akses (15 menit) diperpanjang otomatis.
- Keluar dari satu tab membuat tab lain ikut keluar.
- Akun ber-peran `utama` belum bisa masuk karena `/auth/me/` di backend hanya
  untuk `admin`. Lihat `PERMINTAAN-BACKEND.md` nomor 12.

## Status fitur

"Bisa" berarti sudah diuji terhadap backend di branch `main` per 20 Desember 2026
(commit `0b5a6d5`). Nomor di kolom terakhir merujuk ke `PERMINTAAN-BACKEND.md`.

| Fitur                                                    | Status sekarang                                       | Menunggu backend |
| -------------------------------------------------------- | ----------------------------------------------------- | ---------------- |
| Login, keluar, perpanjang token, penjaga panel           | Bisa                                                  | -                |
| Guru (tambah, ubah, hapus, Draft/Terbit)                 | Bisa                                                  | 18               |
| Program, ekstrakurikuler, fasilitas                      | Bisa, foto tampil                                     | -                |
| Berita, galeri, agenda, prestasi, banner, FAQ            | Bisa                                                  | 7, 25            |
| Profil sekolah (identitas, sambutan, visi, misi, kontak) | Gagal simpan (misi ditolak, error 500)                | 11               |
| Pengaturan SPMB: membuat periode baru                    | Gagal (error 500)                                     | 8, 20            |
| Pengaturan SPMB: mengubah periode yang sudah ada         | Bisa, kecuali usia minimal                            | 20               |
| Pengaturan SPMB: rincian biaya                           | Bisa                                                  | -                |
| Pengaturan SPMB: sesi tes                                | Gagal (error 500); biaya tetap tersimpan              | 9                |
| Akun admin (tambah, ubah, nonaktifkan)                   | Bisa                                                  | 16               |
| Ubah kata sandi                                          | Bisa                                                  | -                |
| Log aktivitas                                            | Tampil, tetapi selalu kosong                          | 15               |
| Halaman publik (beranda, profil, berita, SPMB, FAQ)      | Bisa, draft tidak tampil                              | -                |
| Label kategori berita untuk pengunjung                   | Tidak tampil (pengunjung tidak bisa membaca kategori) | 22               |
| Halaman Arsip untuk pengunjung                           | Selalu kosong                                         | 29               |
| Dashboard: ringkasan pendaftar, Data pendaftar           | "Belum tersedia"                                      | 23               |
| Cek status dan pilih sesi (`/ppdb/status`)               | "Belum dapat digunakan"                               | 23               |
| Grafik kunjungan                                         | Tampil 0, pengunjung belum tercatat                   | 23               |
| Halaman `/ppdb/selesai` (setelah isi Google Form)        | Bisa                                                  | -                |
| Pesan masuk (`/admin/pesan`)                             | "Fitur belum tersedia" (tidak ada di desain)          | 28               |

Setelah menarik update backend, jalankan `python manage.py migrate` di folder
`backend` (ada migrasi baru untuk konten).

Semua baris di atas juga sudah diuji terhadap salinan backend yang ditambal sesuai
usulan di `PERMINTAAN-BACKEND.md` (termasuk endpoint SPMB tiruan). Hasilnya
semua berjalan, jadi begitu backend memperbaikinya, frontend tidak perlu diubah.

## Yang perlu diperhatikan saat menguji

- **Jangan memasukkan data pribadi asli.** Pakai nama, nomor WA, dan email uji.
- Pesan "Belum tersedia" atau "Server belum mengizinkan …" bukan bug frontend.
  Catat nomor permintaan backend yang terkait.
- Pesan kesalahan dari backend ditampilkan apa adanya, kini sudah berbahasa
  Indonesia.
- Konten berstatus Draft atau yang dijadwalkan terbit tidak boleh tampil di
  halaman publik, juga saat admin sedang login. Backend dan frontend sama-sama
  menyaringnya.
- SPMB dibuka bila sakelar **Pendaftaran dibuka** aktif **dan** hari ini berada di
  antara tanggal buka dan tutup.
- Tautan Google Form wajib diisi sebelum sakelar pendaftaran diaktifkan. URL Apps
  Script tidak pernah ditampilkan lagi setelah disimpan; isi hanya bila ingin
  mengganti.

## Screenshot untuk laporan

Mode screenshot sudah tidak ada karena tidak ada lagi bar demo. Untuk tampilan
bersih:

1. Isi data lewat panel admin di server yang dipakai bersama.
2. Jalankan versi produksi supaya ikon **N** Next.js tidak muncul:

   ```bash
   npm run build
   npm run start
   ```

## Peta kode (`src/services`)

| Berkas           | Isi                                                                 |
| ---------------- | ------------------------------------------------------------------- |
| `sumber-api.ts`  | Pemanggilan REST, token, pagination, unggah foto, terjemahan galat  |
| `token.ts`       | Menyimpan sesi login, batas 60 menit, perpanjang token antartab     |
| `sesi.ts`        | Login, keluar, data akun sendiri, ubah kata sandi                   |
| `peta-konten.ts` | Penerjemah Content, Teachers, Program, Facility, SchoolProfile      |
| `peta-spmb.ts`   | Penerjemah Registration, TestSession, Prices                        |
| `peta-ppdb.ts`   | Cek status, pilih sesi, ringkasan, data pendaftar (endpoint usulan) |
| `peta-akun.ts`   | Users, Logs, statistik kunjungan                                    |
| `koleksi.ts`     | Menyimpan hasil di memori dan menyinkronkan antartab                |
| `data.ts`        | Daftar koleksi dan muatan yang dipakai halaman                      |

Bila nama field atau alamat endpoint backend berubah, cukup sesuaikan berkas
`peta-*.ts`. Formulir dan halaman tidak perlu diubah.
