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

"Bisa" berarti sudah diuji terhadap backend di branch `main` per 18 Desember 2026.
Nomor di kolom terakhir merujuk ke `PERMINTAAN-BACKEND.md`.

| Fitur                                                    | Status sekarang                                  | Menunggu backend |
| -------------------------------------------------------- | ------------------------------------------------ | ---------------- |
| Login, keluar, perpanjang token, penjaga panel           | Bisa                                             | -                |
| Guru (tambah, ubah, hapus, Draft/Terbit)                 | Bisa                                             | 2, 18            |
| Program, ekstrakurikuler, fasilitas                      | Bisa disimpan, foto belum tampil                 | 5                |
| Berita, galeri, agenda, prestasi, banner, FAQ            | Gagal simpan (server error 500)                  | 6, 22, 25        |
| Profil sekolah (identitas, sambutan, visi, misi, kontak) | Gagal simpan (misi ditolak, error 500)           | 11               |
| Pengaturan SPMB (periode, biaya, sesi tes)               | Gagal simpan (error 500)                         | 8, 9, 20         |
| Akun admin (tambah, ubah, nonaktifkan)                   | Bisa                                             | 16               |
| Ubah kata sandi                                          | Bisa                                             | 17               |
| Log aktivitas                                            | Tampil, tetapi selalu kosong                     | 15               |
| Halaman publik (beranda, profil, berita, SPMB, FAQ)      | Data tidak tampil untuk pengunjung (butuh login) | 1                |
| Dashboard: ringkasan pendaftar, Data pendaftar           | "Belum tersedia"                                 | 23               |
| Cek status dan pilih sesi (`/ppdb/status`)               | "Belum dapat digunakan"                          | 23               |
| Grafik kunjungan                                         | Tampil 0, pengunjung belum tercatat              | 23               |
| Pesan masuk (`/admin/pesan`)                             | "Fitur belum tersedia" (tidak ada di desain)     | 28               |

Semua baris di atas juga sudah diuji terhadap salinan backend yang ditambal sesuai
usulan di `PERMINTAAN-BACKEND.md` (termasuk endpoint SPMB tiruan). Hasilnya
semua berjalan, jadi begitu backend memperbaikinya, frontend tidak perlu diubah.

## Yang perlu diperhatikan saat menguji

- **Jangan memasukkan data pribadi asli.** Pakai nama, nomor WA, dan email uji.
- Pesan "Belum tersedia" atau "Server belum mengizinkan …" bukan bug frontend.
  Catat nomor permintaan backend yang terkait.
- Pesan kesalahan dari backend ditampilkan apa adanya setelah diterjemahkan. Pesan
  kata sandi masih berbahasa Inggris sampai backend memakai bahasa Indonesia.
- Konten berstatus Draft atau yang dijadwalkan terbit belum boleh tampil di
  halaman publik. Saat ini penyaringan masih di tampilan; backend perlu menyaring
  juga (nomor 2).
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
