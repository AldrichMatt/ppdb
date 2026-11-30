import {
  ambilSemua,
  panggilApi,
  type Isian,
} from "./sumber-api";
import {
  GalatData,
  type KodeBiaya,
  type PengaturanSpmb,
  type Sesi,
  type Sumber,
} from "./tipe";

// Pengaturan SPMB di backend terbagi tiga model: Registration, TestSession, dan
// Prices (branch main, 30 November 2026). Alamat endpoint masih perkiraan.
const JALUR = "/registrations/";
const JALUR_SESI = "/test-sessions/";
const JALUR_BIAYA = "/registration-prices/";

const teks = (v: unknown) => (v == null ? "" : String(v));

const KODE_BIAYA: KodeBiaya[] = [
  "pendaftaran",
  "psikotes",
  "pangkalPutra",
  "pangkalPutri",
  "nafaqah",
  "kegiatan",
];

const bacaSesi = (d: Isian): Sesi => ({
  id: teks(d.id),
  nama: teks(d.session_name),
  tanggal: teks(d.test_date),
  mulai: teks(d.start_time).slice(0, 5),
  selesai: teks(d.end_time).slice(0, 5),
  kapasitas: Number(d.capacity) || 0,
});

const tulisSesi = (s: Sesi, registration: string): Isian => ({
  registration,
  session_name: s.nama,
  test_date: s.tanggal,
  start_time: s.mulai,
  end_time: s.selesai,
  capacity: s.kapasitas,
});

export function sumberPengaturanApi(): Sumber<PengaturanSpmb> {
  async function daftar(): Promise<PengaturanSpmb[]> {
    const semua = await ambilSemua(JALUR);
    const d = semua.find((r) => r.active) ?? semua[0];
    if (!d) throw new GalatData("Periode SPMB belum dibuat di server.");
    const saring = `?registration=${d.id}`;
    const [sesi, harga] = await Promise.all([
      ambilSemua(JALUR_SESI + saring),
      ambilSemua(JALUR_BIAYA + saring),
    ]);
    const biaya = Object.fromEntries(
      KODE_BIAYA.map((k) => [
        k,
        Number(harga.find((h) => h.component === k)?.amount) || 0,
      ]),
    ) as Record<KodeBiaya, number>;

    return [
      {
        id: teks(d.id),
        aktif: !!d.open_registration,
        tahunAjaran: teks(d.academic_year),
        buka: teks(d.open_registration_date),
        tutup: teks(d.close_registration_date),
        kuota: Number(d.quota) || 0,
        acuanUsia: teks(d.base_age_date),
        usiaTahun: Number(d.minimum_year_of_birth) || 0,
        usiaBulan: Number(d.minimum_month_of_birth) || 0,
        sesi: sesi.map(bacaSesi),
        biaya,
        googleForm: teks(d.form_embed),
        grupWa: teks(d.group_chat_link),
        sosialisasi: teks(d.socialization),
      },
    ];
  }

  return {
    daftar,
    async simpan(p) {
      await panggilApi(`${JALUR}${p.id}/`, "PATCH", {
        open_registration: p.aktif,
        academic_year: p.tahunAjaran,
        open_registration_date: p.buka,
        close_registration_date: p.tutup,
        quota: p.kuota,
        base_age_date: p.acuanUsia,
        minimum_year_of_birth: p.usiaTahun,
        minimum_month_of_birth: p.usiaBulan,
        form_embed: p.googleForm,
        group_chat_link: p.grupWa,
        socialization: p.sosialisasi,
      });

      const saring = `?registration=${p.id}`;
      const [sesiLama, hargaLama] = await Promise.all([
        ambilSemua(JALUR_SESI + saring),
        ambilSemua(JALUR_BIAYA + saring),
      ]);
      const idLama = new Set(sesiLama.map((s) => teks(s.id)));
      const idBaru = new Set(p.sesi.map((s) => s.id));

      for (const s of p.sesi) {
        const isian = tulisSesi(s, p.id);
        if (idLama.has(s.id))
          await panggilApi(`${JALUR_SESI}${s.id}/`, "PATCH", isian);
        else
          await panggilApi(JALUR_SESI, "POST", {
            ...isian,
            code: s.id.slice(0, 20),
          });
      }
      for (const id of idLama)
        if (!idBaru.has(id)) await panggilApi(`${JALUR_SESI}${id}/`, "DELETE");

      for (const [order, component] of KODE_BIAYA.entries()) {
        const amount = p.biaya[component];
        const lama = hargaLama.find((h) => h.component === component);
        if (lama)
          await panggilApi(`${JALUR_BIAYA}${lama.id}/`, "PATCH", { amount });
        else
          await panggilApi(JALUR_BIAYA, "POST", {
            registration: p.id,
            component,
            amount,
            order,
          });
      }
      return (await daftar())[0];
    },
    async hapus() {
      throw new GalatData("Pengaturan SPMB tidak dapat dihapus.");
    },
  };
}
