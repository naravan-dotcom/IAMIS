
import { query } from '../config/db.js';

export async function adminDashboard(tahunAkademikId) {
  const [{ rows: a }, { rows: b }, { rows: c }, { rows: d }] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total FROM mahasiswa WHERE status_mahasiswa='aktif'`),
    query(`SELECT COUNT(*)::int AS total FROM dosen`),
    query(`SELECT COUNT(*)::int AS total FROM kelas WHERE tahun_akademik_id=$1`, [tahunAkademikId]),
    query(`SELECT status_krs, COUNT(*)::int AS jumlah FROM krs WHERE tahun_akademik_id=$1 GROUP BY status_krs`, [tahunAkademikId]),
  ]);
  return {
    mahasiswa_aktif: a[0]?.total ?? 0,
    dosen: b[0]?.total ?? 0,
    kelas_aktif: c[0]?.total ?? 0,
    krs: d,
  };
}

export async function dosenDashboard(dosenId, tahunAkademikId) {
  const [{ rows: kelas }, { rows: pending }] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total FROM kelas WHERE dosen_id=$1 AND tahun_akademik_id=$2`, [dosenId, tahunAkademikId]),
    query(`
      SELECT COUNT(*)::int AS total
      FROM krs k JOIN mahasiswa m ON m.mahasiswa_id=k.mahasiswa_id
      WHERE m.dosen_wali_id=$1 AND k.tahun_akademik_id=$2 AND k.status_krs='diajukan'
    `, [dosenId, tahunAkademikId]),
  ]);
  return { kelas_diampu: kelas[0]?.total ?? 0, krs_pending: pending[0]?.total ?? 0 };
}

export async function mahasiswaDashboard(mahasiswaId, tahunAkademikId) {
  const { rows } = await query(`
    SELECT k.krs_id, k.status_krs, k.total_sks,
      (SELECT COUNT(*)::int FROM krs_detail kd WHERE kd.krs_id=k.krs_id) AS jumlah_mk
    FROM krs k WHERE k.mahasiswa_id=$1 AND k.tahun_akademik_id=$2 LIMIT 1
  `, [mahasiswaId, tahunAkademikId]);
  return rows[0] || null;
}
