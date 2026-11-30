# Panduan QA dan penyambungan backend

## Menjalankan

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000`. Panel admin ada di `/admin/login` (isian apa pun bisa
masuk, jangan pakai kata sandi asli).

## Cara kerja mode demo

- Data disimpan di **IndexedDB** browser, jadi tetap ada setelah refresh, tutup
  browser, atau mematikan server.
- Data hanya ada di satu browser dan satu alamat. `localhost:3000`,
  `localhost:3001`, dan `127.0.0.1:3000` dianggap berbeda.
- Perubahan langsung tampil di tab lain pada browser yang sama.
- Kembali ke awal: tombol **Reset ke data awal** di atas panel admin. Lakukan ini
  sebelum memulai satu putaran pengujian.
- Jangan memasukkan data pribadi asli.

## Yang bisa diuji

| Fitur                                                                            | Tambah        | Lihat        | Ubah          | Hapus | Hasilnya di                      |
| -------------------------------------------------------------------------------- | ------------- | ------------ | ------------- | ----- | -------------------------------- |
| Banner, guru, program, fasilitas, berita, galeri, agenda, prestasi, FAQ           | ya            | ya           | ya            | ya    | halaman publik                   |
| Profil (sambutan, sejarah, visi, misi)                                            | -             | ya           | ya            | -     | Beranda, Profil                  |
| Foto konten (potong, zoom, putar)                                                 | ya            | ya           | ya            | ya    | halaman publik                   |
| Draft / Terbit / Arsip, jadwal terbit, urutan                                     | -             | ya           | ya            | -     | halaman publik, Arsip            |
| Periode, kuota, syarat usia, biaya, Google Form, grup WA, sosialisasi             | -             | ya           | ya            | -     | `/ppdb`, daftar, cek status      |
| Sesi tes                                                                          | ya            | ya           | ya            | ya    | cek status, dashboard, pendaftar |
| Pilih sesi (cek status)                                                           | ya, satu kali | ya           | -             | -     | pendaftar, dashboard             |
| Akun admin                                                                        | ya            | ya           | ya + nonaktif | -     | `/admin/akun`                    |
| Pesan masuk (`/admin/pesan`)                                                      | -             | ya           | status        | ya    | -                                |
| Log aktivitas                                                                     | otomatis      | ya           | -             | -     | `/admin/log`                     |
| Data pendaftar                                                                    | -             | cari, filter | -             | -     | -                                |

### Belum bisa diuji (menunggu backend)

Login dan hak akses sungguhan, ubah kata sandi, sinkron Spreadsheet dan Apps
Script, data pendaftar asli, batas 10 kali cek status per menit, dan grafik
kunjungan. Tulisan seperti "tercatat di Spreadsheet" masih simulasi.

### Data uji Cek status (`/ppdb/status`)

| Status                           | Nomor WhatsApp | Tanggal lahir    |
| -------------------------------- | -------------- | ---------------- |
| Terdaftar                        | 081200000010   | 24 April 2020    |
| Formulir Lunas (bisa pilih sesi) | 081200000003   | 11 Maret 2020    |
| Terjadwal Tes                    | 081200000004   | 6 Mei 2020       |
| Diterima                         | 081200000007   | 18 Februari 2020 |
| Tidak Diterima                   | 081200000008   | 15 Agustus 2020  |
| Batal                            | 081200000009   | 12 Januari 2021  |

SPMB dibuka bila sakelar di Pengaturan SPMB aktif **dan** tanggal hari ini berada
di dalam periode.

## Mode screenshot untuk laporan

Menyembunyikan bar "Mode demo", catatan demo, dan ikon **N** Next.js. Data tidak
berubah.

1. Buat file `frontend/.env.local` (file ini tidak ikut ke git) berisi:

   ```env
   NEXT_PUBLIC_MODE_SCREENSHOT=true
   ```

2. Hentikan `npm run dev` dengan Ctrl + C, lalu jalankan lagi.
3. Setelah selesai, ubah menjadi `false` dan jalankan ulang. Untuk QA sebaiknya
   mati, karena tombol **Reset ke data awal** ikut tersembunyi.

Jangan dipakai di website yang dipublikasikan. Di laporan, tetap sebutkan bahwa
tampilan memakai data contoh.

## Menyambungkan backend

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_API_URL` dan sebutkan fitur yang API-nya sudah siap di
   `NEXT_PUBLIC_API_RESOURCES`, misalnya `berita,faq`. Fitur lain tetap lokal.
3. Jalankan ulang `npm run dev` (untuk produksi: `npm run build` lagi).
4. Bila alamat atau nama field berbeda, sesuaikan `src/services/peta-konten.ts`
   dan `src/services/peta-spmb.ts`. Formulir dan halaman tidak perlu diubah.

| Berkas di `src/services` | Isi                                                                 |
| ------------------------ | ------------------------------------------------------------------- |
| `tipe.ts`                | Bentuk data yang dipakai tampilan                                   |
| `data.ts`                | Memilih sumber tiap fitur: browser atau API                         |
| `sumber-lokal.ts`        | Penyimpanan IndexedDB                                               |
| `sumber-api.ts`          | Pemanggilan REST, unggah foto, pagination, dan pesan kesalahan      |
| `peta-konten.ts`         | Penerjemah Content, Teachers, Program, Facility, SchoolProfile      |
| `peta-spmb.ts`           | Penerjemah Registration, TestSession, Prices                        |
| `koleksi.ts`             | Menyimpan hasil di memori dan menyinkronkan antartab                |

### Alamat API yang diharapkan (perkiraan, perlu disepakati)

`/contents/?type=berita`, `/categories/`, `/teachers/`, `/programs/`,
`/facilities/`, `/school-profile/`, `/registrations/`,
`/test-sessions/?registration=1`, `/registration-prices/?registration=1`. Semuanya
`GET`/`POST` di daftar dan `PATCH`/`DELETE` di `/{id}/`.

### Yang perlu disepakati dengan tim backend

- CORS untuk `http://localhost:3000` dengan `CORS_ALLOW_CREDENTIALS`, juga untuk
  berkas media supaya foto bisa dipotong ulang.
- Login (cookie atau JWT) **belum dibuat** di frontend karena bentuknya belum
  ditentukan. Permintaan sudah mengirim cookie dan header `X-CSRFToken`.
- Permintaan tanpa login hanya boleh menerima konten yang sudah terbit. Draft dan
  konten terjadwal harus disaring di server, bukan hanya di tampilan.
- `Teachers.email` wajib, padahal formulir guru tidak punya isian email.
- `Facility.description` wajib, sedangkan di formulir opsional.
- `Program` dan `Facility` belum punya status; `Teachers` hanya `active`. Pada
  mode API pilihan statusnya mengikuti keterbatasan ini.
- `TestSession` belum punya jumlah terisi, dan `Prices.component` memakai kode
  `pendaftaran`, `psikotes`, `pangkalPutra`, `pangkalPutri`, `nafaqah`, `kegiatan`.
- Pendaftar, pilihan sesi, dan pesan masuk belum punya model. Pesan, akun, log, dan
  pilihan sesi selalu lokal sampai diberi sumber API di `data.ts`.
- Kategori berita di server harus bernama Pengumuman, Kegiatan, dan Prestasi.
