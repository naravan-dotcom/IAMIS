
import { query } from '../config/db.js';

export async function findKrsByMahasiswaSemester(client, mahasiswaId, tahunAkademikId) {
  const { rows } = await client.query(
    'SELECT * FROM krs WHERE mahasiswa_id = $1 AND tahun_akademik_id = $2 LIMIT 1 FOR UPDATE',
    [mahasiswaId, tahunAkademikId]
  );
  return rows[0] || null;
}

export async function createKrs(client, mahasiswaId, tahunAkademikId) {
  const { rows } = await client.query(
    `INSERT INTO krs (mahasiswa_id, tahun_akademik_id, status_krs, total_sks)
     VALUES ($1,$2,'draft',0) RETURNING *`,
    [mahasiswaId, tahunAkademikId]
  );
  return rows[0];
}

export async function getKrsHeader(mahasiswaId, tahunAkademikId) {
  const { rows } = await query(`
    SELECT k.*, ta.kode_semester, ta.nama_semester, m.nim, m.nama_lengkap, m.status_mahasiswa
    FROM krs k
    JOIN tahun_akademik ta ON ta.tahun_akademik_id = k.tahun_akademik_id
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    WHERE k.mahasiswa_id = $1 AND k.tahun_akademik_id = $2
    LIMIT 1
  `, [mahasiswaId, tahunAkademikId]);
  return rows[0] || null;
}

export async function getKrsDetails(krsId) {
  const { rows } = await query(`
    SELECT kd.krs_detail_id, kd.krs_id, kd.kelas_id,
           kl.nama_kelas, kl.kuota,
           mk.mk_id, mk.kode_mk, mk.nama_mk, mk.sks,
           d.nama_lengkap AS nama_dosen, d.gelar_depan, d.gelar_belakang,
           COALESCE(j.jadwal, '[]'::json) AS jadwal
    FROM krs_detail kd
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
    JOIN dosen d ON d.dosen_id = kl.dosen_id
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object(
        'hari', jk.hari,
        'jam_mulai', to_char(jk.jam_mulai,'HH24:MI'),
        'jam_selesai', to_char(jk.jam_selesai,'HH24:MI'),
        'ruangan', jk.ruangan
      ) ORDER BY jk.jadwal_id) AS jadwal
      FROM jadwal_kuliah jk WHERE jk.kelas_id = kl.kelas_id
    ) j ON TRUE
    WHERE kd.krs_id = $1
    ORDER BY mk.kode_mk
  `, [krsId]);
  return rows;
}

export async function getKelasForEnroll(client, kelasId) {
  const { rows } = await client.query(`
    SELECT k.*, mk.kode_mk, mk.nama_mk, mk.sks, mk.mk_id
    FROM kelas k
    JOIN mata_kuliah mk ON mk.mk_id = k.mk_id
    WHERE k.kelas_id = $1
    FOR UPDATE OF k
  `, [kelasId]);
  return rows[0] || null;
}

export async function countEnrolled(client, kelasId) {
  const { rows } = await client.query(`
    SELECT COUNT(*)::int AS enrolled
    FROM krs_detail kd
    JOIN krs kr ON kr.krs_id = kd.krs_id
    WHERE kd.kelas_id = $1 AND kr.status_krs IN ('draft','diajukan','disetujui')
  `, [kelasId]);
  return rows[0]?.enrolled ?? 0;
}

export async function getKrsDetailMkIds(client, krsId) {
  const { rows } = await client.query(`
    SELECT kd.krs_detail_id, kd.kelas_id, kl.mk_id, mk.sks, mk.kode_mk, mk.nama_mk
    FROM krs_detail kd
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
    WHERE kd.krs_id = $1
  `, [krsId]);
  return rows;
}

export async function getJadwalByKelasIds(client, kelasIds) {
  if (!kelasIds.length) return [];
  const { rows } = await client.query(
    `SELECT kelas_id, hari, to_char(jam_mulai,'HH24:MI') AS jam_mulai, to_char(jam_selesai,'HH24:MI') AS jam_selesai, ruangan
     FROM jadwal_kuliah WHERE kelas_id = ANY($1::int[])`,
    [kelasIds]
  );
  return rows;
}

export async function getMissingPrereqs(client, mahasiswaId, mkId) {
  const { rows } = await client.query(`
    SELECT pra.mk_prasyarat_id AS mk_id, mk.kode_mk, mk.nama_mk
    FROM mata_kuliah_prasyarat pra
    JOIN mata_kuliah mk ON mk.mk_id = pra.mk_prasyarat_id
    WHERE pra.mk_id = $1
      AND NOT EXISTS (
        SELECT 1
        FROM krs_detail kd
        JOIN krs kr ON kr.krs_id = kd.krs_id
        JOIN kelas kl ON kl.kelas_id = kd.kelas_id
        JOIN nilai n ON n.krs_detail_id = kd.krs_detail_id
        WHERE kr.mahasiswa_id = $2
          AND kr.status_krs = 'disetujui'
          AND kl.mk_id = pra.mk_prasyarat_id
          AND n.nilai_huruf IS NOT NULL
          AND n.nilai_huruf <> 'E'
      )
  `, [mkId, mahasiswaId]);
  return rows;
}

export async function insertKrsDetail(client, krsId, kelasId) {
  const { rows } = await client.query(
    'INSERT INTO krs_detail (krs_id, kelas_id) VALUES ($1,$2) RETURNING *',
    [krsId, kelasId]
  );
  return rows[0];
}

export async function deleteKrsDetail(client, krsId, krsDetailId) {
  const { rowCount } = await client.query(
    'DELETE FROM krs_detail WHERE krs_detail_id = $1 AND krs_id = $2',
    [krsDetailId, krsId]
  );
  return rowCount > 0;
}

export async function recalcTotalSks(client, krsId) {
  const { rows } = await client.query(`
    UPDATE krs SET total_sks = COALESCE((
      SELECT SUM(mk.sks)
      FROM krs_detail kd
      JOIN kelas kl ON kl.kelas_id = kd.kelas_id
      JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
      WHERE kd.krs_id = $1
    ), 0)
    WHERE krs_id = $1
    RETURNING total_sks
  `, [krsId]);
  return rows[0]?.total_sks ?? 0;
}

export async function submitKrs(client, krsId) {
  const { rows } = await client.query(`
    UPDATE krs
    SET status_krs = 'diajukan', tanggal_pengajuan = NOW(), tanggal_persetujuan = NULL
    WHERE krs_id = $1
    RETURNING *
  `, [krsId]);
  return rows[0];
}

export async function listKrsForPa(dosenId, tahunAkademikId) {
  const { rows } = await query(`
    SELECT k.krs_id, k.status_krs, k.total_sks, k.catatan_pa, k.tanggal_pengajuan, k.tanggal_persetujuan,
           m.mahasiswa_id, m.nim, m.nama_lengkap, m.status_mahasiswa,
           ta.kode_semester
    FROM krs k
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    JOIN tahun_akademik ta ON ta.tahun_akademik_id = k.tahun_akademik_id
    WHERE m.dosen_wali_id = $1 AND k.tahun_akademik_id = $2
    ORDER BY CASE k.status_krs WHEN 'diajukan' THEN 1 WHEN 'draft' THEN 2 WHEN 'ditolak' THEN 3 ELSE 4 END, m.nim
  `, [dosenId, tahunAkademikId]);
  return rows;
}

export async function getKrsByIdForPa(client, krsId) {
  const { rows } = await client.query(`
    SELECT k.*, m.dosen_wali_id, m.mahasiswa_id, m.status_mahasiswa
    FROM krs k
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    WHERE k.krs_id = $1
    FOR UPDATE OF k
  `, [krsId]);
  return rows[0] || null;
}

export async function setKrsStatus(client, krsId, status, catatanPa = null) {
  const { rows } = await client.query(`
    UPDATE krs
    SET status_krs = $2,
        catatan_pa = $3,
        tanggal_persetujuan = CASE WHEN $2 = 'disetujui' THEN NOW() ELSE NULL END
    WHERE krs_id = $1
    RETURNING *
  `, [krsId, status, catatanPa]);
  return rows[0];
}


export async function getKrsHeaderById(krsId) {
  const { rows } = await query(`
    SELECT k.*, ta.kode_semester, ta.nama_semester,
           m.mahasiswa_id, m.nim, m.nama_lengkap, m.status_mahasiswa, m.dosen_wali_id,
           dw.nama_lengkap AS nama_dosen_pa
    FROM krs k
    JOIN tahun_akademik ta ON ta.tahun_akademik_id = k.tahun_akademik_id
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    LEFT JOIN dosen dw ON dw.dosen_id = m.dosen_wali_id
    WHERE k.krs_id = $1
    LIMIT 1
  `, [krsId]);
  return rows[0] || null;
}
export async function listKrsMonitoring(tahunAkademikId) {
  const { rows } = await query(`
    SELECT k.krs_id, k.status_krs, k.total_sks, k.catatan_pa, k.tanggal_pengajuan,
           m.nim, m.nama_lengkap, m.status_mahasiswa,
           ps.nama_prodi,
           dw.nama_lengkap AS nama_dosen_pa,
           (SELECT COUNT(*)::int FROM krs_detail kd WHERE kd.krs_id = k.krs_id) AS jumlah_mk
    FROM krs k
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    LEFT JOIN program_studi ps ON ps.prodi_id = m.prodi_id
    LEFT JOIN dosen dw ON dw.dosen_id = m.dosen_wali_id
    WHERE k.tahun_akademik_id = $1
    ORDER BY k.status_krs, m.nim
  `, [tahunAkademikId]);
  return rows;
}
