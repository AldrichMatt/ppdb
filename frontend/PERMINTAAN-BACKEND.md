# Permintaan untuk tim backend

Dari tim frontend, 18 Desember 2026. Dasar pemeriksaan: folder `backend/` di branch
`main` (commit `1aafb38`).

Frontend sudah sepenuhnya memakai API (login JWT, semua menu admin, dan halaman
publik). Penyimpanan lokal dan data contoh sudah dihapus. Semua usulan di bawah
sudah kami coba pada **salinan** backend yang kami tambal sendiri (tidak ada
berkas di `backend/` yang kami ubah). Dengan tambalan itu, semua fitur frontend
berjalan. Jadi begitu poin-poin ini selesai, frontend tidak perlu diubah lagi.

## Ringkasan prioritas

| Prioritas                                       | Nomor                          |
| ----------------------------------------------- | ------------------------------ |
| **Wajib**, fitur gagal atau error 500 tanpa ini | 1, 5, 6, 8, 9, 11, 20, 23      |
| **Keamanan**, perlu sebelum website dipublikasi | 2, 3, 4, 7, 15, 21, 27         |
| **Penting**, fitur jalan tetapi kurang lengkap  | 12, 14, 16, 17, 22             |
| **Saran dan konfirmasi**                        | 10, 13, 18, 19, 24, 25, 26, 28 |

Format galat backend `{success, message, errors, status_code}` sudah dibaca
frontend. Pesan di `errors` ditampilkan ke admin, jadi sebaiknya tetap berbahasa
Indonesia.

---

## A. Hak akses dan data publik

### 1. Pengunjung tidak bisa membaca data apa pun (Wajib)

`IsAdminOrReadOnly` di `apps/core/permissions.py` menolak semua permintaan tanpa
login, termasuk `GET`. Akibatnya `GET /contents/`, `/programs/`, `/facilities/`,
`/school-profiles/`, `/registrations/`, `/test-sessions/`, dan `/prices/` menjawab
401 untuk pengunjung. Beranda, Profil, Berita, Info SPMB, dan FAQ kosong.

Usulan: `SAFE_METHODS` boleh tanpa login, perubahan tetap hanya `admin`. Lakukan
bersama nomor 2 dan 21 supaya data yang belum boleh dilihat tidak ikut terbuka.

### 2. Draft dan guru nonaktif ikut terkirim ke pengunjung (Keamanan)

Saat ini `/teachers/` tanpa login juga mengembalikan guru `active=false`. Setelah
nomor 1, konten Draft juga akan terbuka. Frontend memang menyaring di tampilan,
tetapi datanya tetap bisa dibaca lewat API.

Usulan untuk permintaan tanpa login:

- `/contents/`: hanya `status="terbit"` dan (`published_at` kosong atau
  `published_at <= sekarang`).
- `/teachers/`: hanya `active=true`.

### 3. `/teachers/` bisa diubah siapa saja (Keamanan)

`apps/teachers/views.py` memakai `AllowAny`, jadi siapa pun bisa menambah,
mengubah, dan menghapus guru tanpa login. Ganti dengan izin yang sama seperti
nomor 1.

### 4. `/auth/register/` terbuka untuk umum (Keamanan)

Siapa pun bisa membuat akun. Frontend tidak memakai endpoint ini (akun dibuat
admin lewat `/users/`). Usulan: hapus, atau batasi untuk `IsAdmin`.

### 21. URL Apps Script dan Spreadsheet ikut terbaca (Keamanan)

`apps_script_link` membuka data pribadi pendaftar. Setelah nomor 1, URL ini akan
terbaca pengunjung lewat `GET /registrations/`.

Usulan:

- `apps_script_link`: `write_only=True` untuk semua (frontend tidak pernah
  membacanya, hanya mengirim bila admin mengisi yang baru).
- `spreadsheet_embed`: hanya dikirim untuk admin.

### 27. `backend/.env` pernah ter-commit (Keamanan)

Commit `e3ab9e0` memuat `backend/.env` berisi kredensial database. Walau sudah
dihapus, isinya masih ada di riwayat git. Mohon ganti kata sandi database yang
pernah dipakai.

---

## B. Bug yang membuat penyimpanan gagal

### 5. Foto tidak bisa ditampilkan (Wajib)

`config/settings.py` belum punya `MEDIA_URL` dan `MEDIA_ROOT`, dan berkas tidak
disajikan. Contoh: setelah unggah, API mengembalikan
`http://localhost:8000/program_images/uji.png`, tetapi alamat itu 404.

Usulan:

- `MEDIA_URL = "/media/"`, `MEDIA_ROOT = BASE_DIR / "media"`, lalu tambahkan
  `static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)` di
  `config/urls.py` untuk pengembangan.
- Respons media juga perlu header CORS. Saat admin memotong ulang foto lama,
  frontend memuat gambar ke canvas dengan `crossOrigin="anonymous"`.

Frontend mengirim foto sebagai `multipart/form-data` (field `image`,
`headmaster_image`) dan membaca URL lengkap dari respons.

### 6. Migrasi tertinggal, `POST /contents/` error 500 (Wajib)

Model `Content` tidak punya `updated_at`, tetapi `contents/migrations/0001_initial.py`
membuat kolom `updated_at` yang wajib diisi. Insert gagal dan semua konten
(berita, galeri, agenda, prestasi, banner, FAQ) tidak bisa ditambah.
`makemigrations` juga menghasilkan migrasi baru untuk 12 aplikasi lain, misalnya
`activity_logs` (`user` boleh kosong) dan `users`.

Usulan: tambahkan lagi `updated_at = models.DateTimeField(auto_now=True)` pada
`Content` (frontend menampilkannya di kolom "Diubah"), lalu jalankan
`makemigrations` dan commit semua berkas migrasinya.

### 8. `RegistrationSerializer` error 500 (Wajib)

Berkas `apps/registrations/serializers.py`:

- Baris 3: `from django.utils.timezone import timezone` mengimpor
  `datetime.timezone`, yang tidak punya `now()`. Seharusnya
  `from django.utils import timezone`.
- `validate_open_registration_date` dan `validate_close_registration_date`
  membandingkan `date` dengan string dari `initial_data`, jadi muncul `TypeError`.
  Pindahkan ke `validate(self, attrs)` dan pakai nilai `self.instance` bila field
  tidak dikirim.
- Aturan "tanggal buka tidak boleh sebelum hari ini" sebaiknya hanya berlaku saat
  membuat periode atau saat tanggal buka diubah. Kalau tidak, periode yang sedang
  berjalan tidak bisa disunting. Frontend kini hanya mengirim field yang berubah
  untuk menghindari masalah ini.
- `updated_by` tidak pernah terisi (lihat nomor 7).

### 9. `TestSessionSerializer` salah dan error 500 (Wajib)

Berkas `apps/test_sessions/serializers.py`:

- `registration = PrimaryKeyRelatedField(queryset=TestSession.objects.all())`
  seharusnya `Registration.objects.all()`.
- `validate()` mewajibkan tanggal tes di antara tanggal buka dan tutup
  pendaftaran. Di alur SPMB, psikotes justru **setelah** pendaftaran ditutup
  (contoh: pendaftaran Juli–September, psikotes November). Usulan: cukup
  `test_date >= open_registration_date`, atau hapus aturan ini.
- `validate_end_time` membandingkan `time` dengan string `start_time` dari
  `initial_data`, jadi error 500. Pindahkan ke `validate()`.
- Pada `PATCH` sebagian, `attrs.get("registration")` bernilai `None` dan
  `validate()` crash. Pakai nilai dari `self.instance`.
- `code` unik untuk semua tahun. Frontend membuat kode unik otomatis
  (`sesi-pagi-k3x9a`), jadi ini tidak menghalangi, tetapi
  `unique_together = (registration, code)` lebih tepat.

### 11. `SchoolProfileSerializer` error 500 (Wajib)

Berkas `apps/school_profile/serializers.py`:

- `mission` adalah `JSONField`, tetapi `validate_mission` memanggil `.strip()`.
  Frontend mengirim misi sebagai **array string** (satu poin per baris), sehingga
  muncul `AttributeError`. Usulan: terima list berisi string yang tidak kosong.
- `virtual_maps_embed` tidak pernah dipanggil DRF. Mungkin maksudnya
  `validate_maps_embed`.
- `maps_embed` adalah `URLField` dengan batas 200 karakter, padahal URL embed
  Google Maps biasanya lebih panjang. Usulan: `max_length=1000`. Saat ini frontend
  membatasi 200 karakter.
- `updated_by` selalu `null` (lihat nomor 7).

### 20. Syarat usia ditolak (Wajib)

Desain memakai **usia minimal**: 6 tahun 6 bulan per tanggal acuan. Namun
`minimum_year_of_birth` divalidasi sebagai tahun lahir (1900–tahun ini) dan
`minimum_month_of_birth` sebagai bulan (1–12). Frontend mengirim `6` dan `6`,
lalu ditolak dengan "Tahun lahir minimal harus lebih besar dari 1900".

Usulan: ubah artinya menjadi usia, dengan batas tahun 0–20 dan bulan 0–11. Bila
nama field ikut diganti (mis. `minimum_age_years`, `minimum_age_months`), kabari
kami supaya satu baris di `src/services/peta-spmb.ts` disesuaikan.

---

## C. Kelengkapan

### 7. `made_by` dan `updated_by` diisi dari client (Keamanan)

`ContentSerializer` mewajibkan `made_by` dan `updated_by` dikirim client, jadi
pengguna bisa mengaku sebagai orang lain. Frontend sementara mengirim id akun yang
sedang login.

Usulan: jadikan `read_only`, lalu isi di view:

```python
def perform_create(self, serializer):
    serializer.save(made_by=self.request.user, updated_by=self.request.user)

def perform_update(self, serializer):
    serializer.save(updated_by=self.request.user)
```

Lakukan juga untuk `SchoolProfile.updated_by` dan `Registration.updated_by`.

### 12. Peran `admin` dan `utama` belum sesuai desain (Penting)

Di backend hanya `admin` yang boleh melakukan semuanya. `/auth/me/` memakai
`IsAdmin`, jadi akun `utama` tidak bisa masuk panel sama sekali. Frontend
menampilkan "Akun ini belum punya akses ke panel admin". Di dokumen desain,
pengelolaan akun justru dipegang peran utama.

Mohon diputuskan bersama:

- peran mana yang boleh mengelola akun;
- peran mana yang boleh mengubah konten dan pengaturan SPMB.

Setelah itu `/auth/me/` sebaiknya cukup `IsAuthenticated`. Frontend akan
menyembunyikan menu sesuai peran. Saat ini frontend membuat akun baru dengan
`role: "admin"`. Catatan: `AdminUserViewSet` di `apps/users/views.py` tidak
dipakai di URL mana pun.

### 14. Filter `?type=` dan `?registration=` diabaikan (Penting)

`GET /contents/?type=berita` tetap mengembalikan semua jenis. Begitu juga
`/test-sessions/?registration=1` dan `/prices/?registration=1`. Frontend
sementara mengambil semua halaman lalu menyaring sendiri, yang makin lambat
seiring data bertambah.

Usulan: `filterset_fields = ["type", "status"]` di `ContentViewSet` dan
`filterset_fields = ["registration"]` di `TestSessionViewSet` serta
`PricesViewSet`. `DjangoFilterBackend` sudah terpasang di settings.

### 15. Log aktivitas (Keamanan)

- `LogsViewSet` adalah `ModelViewSet`, jadi log bisa diubah dan dihapus. Usulan:
  `ReadOnlyModelViewSet`.
- Belum ada yang menulis log, sehingga tabel di panel selalu kosong. Usulan:
  catat otomatis login, tambah, ubah, dan hapus pada konten, profil, SPMB, dan
  akun (lewat signal atau mixin di view).

Frontend membaca field `id`, `user`, `action`, `object_type`, `object_id`,
`old_data`, `new_data`, dan `created_at`.

### 16. `last_login` tidak pernah terisi (Penting)

Login JWT tidak memperbarui `last_login`, sehingga kolom "Terakhir login"
selalu "Belum pernah". Usulan: `"UPDATE_LAST_LOGIN": True` di `SIMPLE_JWT`.

### 17. Bahasa dan zona waktu (Penting)

`LANGUAGE_CODE = "en-us"` membuat pesan validasi Django berbahasa Inggris
(mis. pesan kata sandi "This password is too common."). Usulan:
`LANGUAGE_CODE = "id"`. Pertimbangkan juga `TIME_ZONE = "Asia/Jakarta"` supaya
tanggal kunjungan harian (`VisitorStats.date`) mengikuti hari di Indonesia.

### 22. Nama kategori berita (Penting)

`/categories/` hanya untuk admin dan respons konten hanya berisi id kategori.
Pengunjung tidak bisa melihat nama kategorinya. Usulan: tambahkan
`category_name = serializers.CharField(source="category.name", read_only=True)` di
`ContentSerializer`, atau izinkan `GET /categories/` tanpa login.

Frontend membuat kategori Pengumuman, Kegiatan, atau Prestasi lewat
`POST /categories/` bila belum ada.

### 25. `slug` wajib dikirim client (Saran)

`Content.slug` wajib dan unik. Frontend membuat `judul-berita-<kode waktu>`.
Usulan: buat slug di server bila kosong.

---

## D. Endpoint baru

### 23. SPMB lewat Apps Script dan pencatat kunjungan (Wajib)

Data pendaftar ada di Google Spreadsheet (bagian 8 dokumen desain basis data).
Frontend tidak boleh memegang URL Apps Script, jadi backend perlu meneruskannya.
Frontend sudah memanggil alamat di bawah ini. Bila belum ada, halaman
menampilkan "belum tersedia". Bentuk respons sudah kami uji dengan endpoint
tiruan.

Catatan teknis: respons "tidak ditemukan" harus berupa **JSON**. Respons 404
berbentuk HTML (bawaan Django) dibaca frontend sebagai "endpoint belum ada".

#### `POST /api/ppdb/status/cek/`

Tanpa login. Mohon batasi 10 kali per menit per IP (`ScopedRateThrottle`).

```json
// Permintaan. Nomor WA sudah dinormalkan frontend: 08… → 628…
{ "whatsapp": "6281200000003", "tanggal_lahir": "2020-03-11" }
```

```json
// 200, ditemukan
{
  "found": true,
  "no_pendaftaran": "SPMB-2027-0003",
  "nama_panggilan": "Fulan",
  "status": "Formulir Lunas",
  "sesi": "",
  "pilihan_sesi": [
    {
      "id": "sesi-pagi-k3x9a",
      "nama": "Sesi Pagi",
      "waktu": "Sabtu, 10/04/2027 · 08.00–10.00",
      "terisi": 3,
      "kapasitas": 25
    }
  ],
  "boleh_ganti_sesi": true
}
```

Bila tidak ditemukan: `404` dengan `{"found": false}` (atau `200` dengan
`{"found": false}`).

- `status` salah satu dari: `Terdaftar`, `Formulir Lunas`, `Terjadwal Tes`,
  `Diterima`, `Tidak Diterima`, `Batal`.
- `sesi` berisi kode sesi yang dipilih, atau kosong.
- `pilihan_sesi[].id` sama dengan `TestSession.code`. `waktu` adalah teks siap
  tampil.
- Jangan kirim data pribadi lain selain nama panggilan.

#### `POST /api/ppdb/status/sesi/`

Tanpa login, dengan batas yang sama.

```json
{
  "whatsapp": "6281200000003",
  "tanggal_lahir": "2020-03-11",
  "sesi_id": "sesi-pagi-k3x9a"
}
```

Respons berbentuk sama dengan `cek` (status menjadi `Terjadwal Tes`, `sesi`
terisi). Bila sesi penuh atau tidak boleh diganti: `400`/`422` dengan
`message` yang akan ditampilkan ke orang tua.

#### `GET /api/ppdb/ringkasan/`

Khusus admin. `?segarkan=1` berarti ambil ulang dari Spreadsheet; tanpa itu
boleh memakai cache (mis. 5 menit).

```json
{
  "total": 12,
  "hari_ini": 2,
  "per_status": {
    "Terdaftar": 4,
    "Formulir Lunas": 3,
    "Terjadwal Tes": 3,
    "Diterima": 1,
    "Tidak Diterima": 0,
    "Batal": 1
  },
  "flag_usia": 1,
  "diterima": 1,
  "sesi": [
    {
      "id": "sesi-pagi-k3x9a",
      "nama": "Sesi Pagi",
      "terisi": 4,
      "kapasitas": 25
    }
  ],
  "diperbarui": "2026-12-18T04:00:00Z"
}
```

#### `GET /api/ppdb/pendaftar/`

Khusus admin, `?segarkan=1` sama seperti di atas. Boleh berupa array langsung
atau `{"pendaftar": [...]}`.

```json
{
  "pendaftar": [
    {
      "no": "SPMB-2027-0001",
      "nama": "Nama Calon Siswa",
      "usia": "6 th 9 bln",
      "flag_usia": false,
      "sesi": "sesi-pagi-k3x9a",
      "status": "Terjadwal Tes",
      "whatsapp": "6281200000001",
      "ttl": "Bandung, 1 Oktober 2020",
      "asal_tk": "TK …",
      "orang_tua": "Nama Ayah / Nama Ibu",
      "waktu_daftar": "2026-12-01 09:00",
      "baris_url": "https://docs.google.com/spreadsheets/d/…/edit#gid=0&range=A2"
    }
  ]
}
```

#### `POST /api/stats/hit/`

Tanpa login, dengan throttle.

```json
{ "page": "/profil" }
```

Respons: `204`. Tambah `VisitorStats.amount` untuk baris (`date` hari ini,
`page`), atau buat baris baru. Frontend memanggilnya sekali per halaman per sesi
browser. Grafik admin membaca `GET /api/stats/` dan menjumlahkan `amount` per
bulan.

---

## E. Saran dan konfirmasi

### 10. `PricesViewSet` merujuk field `price`

`search_fields` dan `ordering_fields` berisi `price`, padahal nama field-nya
`amount`. Akibatnya `?ordering=price` atau `?search=` bisa error.

### 13. `requirements.txt` belum ada

Kami harus menebak paket untuk menjalankan backend. Mohon tambahkan
`requirements.txt` (`pip freeze`).

### 18. Email guru wajib dan unik

`Teachers.email` wajib dan unik. Frontend sudah menambah isian email (wajib,
tidak ditampilkan di website). Bila sebenarnya opsional, ubah ke
`blank=True, null=True`.

### 19. Deskripsi fasilitas wajib

Frontend sudah mengikuti aturan ini. Mohon konfirmasi bahwa memang disengaja.

### 24. Koleksi Postman

`.postman/resources.yaml` merujuk berkas yang tidak ada di repo.

### 26. CORS

Frontend memakai header `Authorization: Bearer …` tanpa cookie, jadi
`CORS_ALLOW_CREDENTIALS` tidak diperlukan. Pastikan asal frontend produksi
dimasukkan ke `CORS_ALLOWED_ORIGINS`.

### 28. Menu "Pesan masuk"

Menu ini tidak ada di dokumen desain. Di frontend, halamannya kini menampilkan
"Fitur belum tersedia". Mohon putuskan: menu dihapus, atau dibuatkan model dan
endpoint (mis. `POST /messages/` untuk umum, serta `GET`/`PATCH`/`DELETE` untuk
admin).

---

## Yang sudah disesuaikan di frontend

- Login JWT dengan `/auth/login/`, `/auth/refresh/` (rotasi, aman untuk banyak
  tab), `/auth/logout/` (blacklist), `/auth/me/`, dan `/auth/change-password/`.
- Semua daftar mengikuti pagination DRF (`results` dan `next`).
- Peta field: `src/services/peta-konten.ts`, `peta-spmb.ts`, `peta-akun.ts`, dan
  `peta-ppdb.ts`. Bila nama field berubah, cukup kabari kami.
- `PATCH` hanya mengirim field yang berubah (profil dan periode SPMB).
- Sesi tes: yang dihapus di form akan di-`DELETE`, yang berubah di-`PATCH`, yang
  baru di-`POST` dengan kode otomatis. Biaya disimpan per komponen dengan kode
  `pendaftaran`, `psikotes`, `pangkalPutra`, `pangkalPutri`, `nafaqah`, dan
  `kegiatan`.
