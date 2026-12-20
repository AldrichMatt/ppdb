import { buatSlug } from "./peta-konten";
import { ambilSemua, panggilApi, type Isian } from "./sumber-api";
import {
  GalatData,
  pesanGalat,
  type KodeBiaya,
  type PengaturanSpmb,
  type Sesi,
  type Sumber,
} from "./tipe";

// Pengaturan SPMB di backend terbagi tiga endpoint: /registrations/ (periode),
// /test-sessions/ (sesi tes), dan /prices/ (rincian biaya).
const JALUR = "/registrations/";
const JALUR_SESI = "/test-sessions/";
const JALUR_BIAYA = "/prices/";

const teks = (v: unknown) => (v == null ? "" : String(v));
const kosongJadiNull = (v: string) => (v.trim() ? v.trim() : null);

export const KODE_BIAYA: KodeBiaya[] = [
  "pendaftaran",
  "psikotes",
  "pangkalPutra",
  "pangkalPutri",
  "nafaqah",
  "kegiatan",
];

const bacaSesi = (d: Isian): Sesi => ({
  id: teks(d.id),
  kode: teks(d.code),
  nama: teks(d.session_name),
  tanggal: teks(d.test_date),
  mulai: teks(d.start_time).slice(0, 5),
  selesai: teks(d.end_time).slice(0, 5),
  kapasitas: Number(d.capacity) || 0,
});

const tulisSesi = (s: Sesi, registration: string): Isian => ({
  registration: Number(registration),
  session_name: s.nama,
  test_date: s.tanggal,
  start_time: s.mulai,
  end_time: s.selesai,
  capacity: s.kapasitas,
});

/** Kode sesi baru, mis. "sesi-pagi-k3x9a" (unik dan maksimal 20 karakter). */
const kodeSesi = (nama: string) =>
  `${buatSlug(nama, 12).replace(/-+$/, "") || "sesi"}-${Date.now().toString(36).slice(-5)}`;

// Backend belum menyaring ?registration=, jadi disaring lagi di sini.
const milik = (id: string) => (d: Isian) => teks(d.registration) === id;

export function sumberPengaturanApi(): Sumber<PengaturanSpmb> {
  async function daftar(): Promise<PengaturanSpmb[]> {
    const semua = await ambilSemua(JALUR);
    // Periode yang aktif dulu, lalu yang paling baru dibuat.
    const d = semua.toSorted(
      (a, b) =>
        Number(!!b.active) - Number(!!a.active) ||
        teks(b.created_at).localeCompare(teks(a.created_at)),
    )[0];
    if (!d) return [];
    const id = teks(d.id);
    const saring = `?registration=${id}`;
    const [sesi, harga] = await Promise.all([
      ambilSemua(JALUR_SESI + saring),
      ambilSemua(JALUR_BIAYA + saring),
    ]);
    const hargaIni = harga.filter(milik(id));
    const biaya = Object.fromEntries(
      KODE_BIAYA.map((k) => [
        k,
        Number(hargaIni.find((h) => h.component === k)?.amount) || 0,
      ]),
    ) as Record<KodeBiaya, number>;

    return [
      {
        id,
        aktif: !!d.open_registration,
        tahunAjaran: teks(d.academic_year),
        buka: teks(d.open_registration_date),
        tutup: teks(d.close_registration_date),
        kuota: Number(d.quota) || 0,
        acuanUsia: teks(d.base_age_date),
        usiaTahun: Number(d.minimum_year_of_birth) || 0,
        usiaBulan: Number(d.minimum_month_of_birth) || 0,
        sesi: sesi.filter(milik(id)).map(bacaSesi),
        biaya,
        googleForm: teks(d.form_embed),
        spreadsheet: teks(d.spreadsheet_embed),
        // URL Apps Script membuka data pribadi pendaftar, jadi tidak ditampilkan.
        appsScript: "",
        grupWa: teks(d.group_chat_link),
        sosialisasi: teks(d.socialization),
      },
    ];
  }

  // Id periode yang sudah terbuat di server, tetapi sesi atau biayanya gagal
  // disimpan. Simpan berikutnya mengubah periode ini, bukan membuat periode kedua.
  let idTertunda = "";

  async function simpanSesi(p: PengaturanSpmb, id: string) {
    const sesiLama = await ambilSemua(`${JALUR_SESI}?registration=${id}`).then(
      (x) => x.filter(milik(id)),
    );
    const idLama = new Set(sesiLama.map((s) => teks(s.id)));
    const idTetap = new Set(p.sesi.map((s) => s.id).filter(Boolean));

    for (const id of idLama)
      if (!idTetap.has(id)) await panggilApi(`${JALUR_SESI}${id}/`, "DELETE");
    for (const s of p.sesi) {
      const isian = tulisSesi(s, id);
      if (s.id && idLama.has(s.id)) {
        const lama = sesiLama.find((x) => teks(x.id) === s.id);
        const sama =
          lama &&
          JSON.stringify(tulisSesi(bacaSesi(lama), id)) ===
            JSON.stringify(isian);
        if (!sama) await panggilApi(`${JALUR_SESI}${s.id}/`, "PATCH", isian);
      } else
        await panggilApi(JALUR_SESI, "POST", {
          ...isian,
          code: s.kode || kodeSesi(s.nama),
        });
    }
  }

  async function simpanBiaya(p: PengaturanSpmb, id: string) {
    const hargaLama = await ambilSemua(
      `${JALUR_BIAYA}?registration=${id}`,
    ).then((x) => x.filter(milik(id)));
    for (const [order, component] of KODE_BIAYA.entries()) {
      const amount = p.biaya[component];
      const lama = hargaLama.find((h) => h.component === component);
      if (lama) {
        if (Number(lama.amount) !== amount)
          await panggilApi(`${JALUR_BIAYA}${lama.id}/`, "PATCH", { amount });
      } else
        await panggilApi(JALUR_BIAYA, "POST", {
          registration: Number(id),
          component,
          amount,
          order,
        });
    }
  }

  return {
    daftar,
    async simpan(p, baru) {
      if (baru && idTertunda) {
        p = { ...p, id: idTertunda };
        baru = false;
      }
      const isian: Isian = {
        open_registration: p.aktif,
        academic_year: p.tahunAjaran,
        open_registration_date: kosongJadiNull(p.buka),
        close_registration_date: kosongJadiNull(p.tutup),
        quota: p.kuota,
        base_age_date: kosongJadiNull(p.acuanUsia),
        minimum_year_of_birth: p.usiaTahun,
        minimum_month_of_birth: p.usiaBulan,
        form_embed: kosongJadiNull(p.googleForm),
        spreadsheet_embed: kosongJadiNull(p.spreadsheet),
        group_chat_link: kosongJadiNull(p.grupWa),
        socialization: p.sosialisasi,
        // Dikirim hanya bila admin mengisi yang baru.
        ...(p.appsScript.trim() && { apps_script_link: p.appsScript.trim() }),
        ...(baru && { active: true }),
      };
      let idPeriode = p.id;
      if (baru) {
        const d = await panggilApi<Isian>(JALUR, "POST", isian);
        idPeriode = teks(d.id);
      } else {
        // Hanya field yang berubah yang dikirim. Backend menolak tanggal buka
        // yang sudah lewat, jadi tanggal yang tidak diubah jangan dikirim ulang
        // (kalau dikirim, periode yang sedang berjalan tidak bisa diubah sama sekali).
        const lama = await panggilApi<Isian>(`${JALUR}${p.id}/`);
        const kirim = Object.fromEntries(
          Object.entries(isian).filter(
            ([k, v]) =>
              JSON.stringify(v ?? null) !== JSON.stringify(lama[k] ?? null),
          ),
        );
        if (Object.keys(kirim).length)
          await panggilApi(`${JALUR}${p.id}/`, "PATCH", kirim);
      }
      // Biaya dan sesi disimpan terpisah, supaya yang satu tetap tersimpan
      // walaupun yang lain gagal.
      const gagal: string[] = [];
      for (const [bagian, simpanBagian] of [
        ["rincian biaya", simpanBiaya],
        ["sesi tes", simpanSesi],
      ] as const) {
        try {
          await simpanBagian(p, idPeriode);
        } catch (e) {
          gagal.push(`${bagian} belum tersimpan (${pesanGalat(e)})`);
        }
      }
      if (gagal.length) {
        idTertunda = idPeriode;
        throw new GalatData(
          `Periode SPMB tersimpan, tetapi ${gagal.join("; ")}. Coba simpan lagi.`,
        );
      }
      idTertunda = "";
      const [hasil] = await daftar();
      if (!hasil)
        throw new GalatData("Pengaturan tersimpan, tetapi gagal dibaca ulang.");
      return hasil;
    },
    async hapus() {
      throw new GalatData("Pengaturan SPMB tidak dapat dihapus.");
    },
  };
}
