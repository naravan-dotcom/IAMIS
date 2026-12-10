
import { query } from '../config/db.js';

export async function listKelasByTahunAkademik(tahunAkademikId) {
  const { rows } = await query(`
    SELECT k.kelas_id, k.mk_id, k.dosen_id, k.tahun_akademik_id, k.nama_kelas, k.kuota,
           mk.kode_mk, mk.nama_mk, mk.sks, mk.semester_paket,
           d.nama_lengkap AS nama_dosen, d.gelar_depan, d.gelar_belakang,
           ta.kode_semester, ta.nama_semester,
           COALESCE(j.jadwal, '[]'::json) AS jadwal,
           COALESCE(e.enrolled, 0) AS enrolled
    FROM kelas k
    JOIN mata_kuliah mk ON mk.mk_id = k.mk_id
    JOIN dosen d ON d.dosen_id = k.dosen_id
    JOIN tahun_akademik ta ON ta.tahun_akademik_id = k.tahun_akademik_id
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object(
        'jadwal_id', jk.jadwal_id, 'hari', jk.hari,
        'jam_mulai', to_char(jk.jam_mulai,'HH24:MI'),
        'jam_selesai', to_char(jk.jam_selesai,'HH24:MI'),
        'ruangan', jk.ruangan
      ) ORDER BY jk.jadwal_id) AS jadwal
      FROM jadwal_kuliah jk WHERE jk.kelas_id = k.kelas_id
    ) j ON TRUE
    LEFT JOIN LATERAL (
      SELECT COUNT(*)::int AS enrolled
      FROM krs_detail kd
      JOIN krs kr ON kr.krs_id = kd.krs_id
      WHERE kd.kelas_id = k.kelas_id AND kr.status_krs IN ('draft','diajukan','disetujui')
    ) e ON TRUE
    WHERE k.tahun_akademik_id = $1
    ORDER BY mk.kode_mk, k.nama_kelas
  `, [tahunAkademikId]);
  return rows;
}

export async function listKelasByDosen(dosenId, tahunAkademikId) {
  const { rows } = await query(`
    SELECT k.kelas_id, k.mk_id, k.nama_kelas, k.kuota,
           mk.kode_mk, mk.nama_mk, mk.sks,
           ta.kode_semester,
           COALESCE(j.jadwal, '[]'::json) AS jadwal
    FROM kelas k
    JOIN mata_kuliah mk ON mk.mk_id = k.mk_id
    JOIN tahun_akademik ta ON ta.tahun_akademik_id = k.tahun_akademik_id
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object(
        'hari', jk.hari,
        'jam_mulai', to_char(jk.jam_mulai,'HH24:MI'),
        'jam_selesai', to_char(jk.jam_selesai,'HH24:MI'),
        'ruangan', jk.ruangan
      ) ORDER BY jk.jadwal_id) AS jadwal
      FROM jadwal_kuliah jk WHERE jk.kelas_id = k.kelas_id
    ) j ON TRUE
    WHERE k.dosen_id = $1 AND k.tahun_akademik_id = $2
    ORDER BY mk.kode_mk, k.nama_kelas
  `, [dosenId, tahunAkademikId]);
  return rows;
}
