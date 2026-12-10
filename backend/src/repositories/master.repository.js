
import { query } from '../config/db.js';

export async function listProdi() {
  const { rows } = await query('SELECT * FROM program_studi ORDER BY prodi_id');
  return rows;
}

export async function listTahunAkademik() {
  const { rows } = await query('SELECT * FROM tahun_akademik ORDER BY tahun_akademik_id DESC');
  return rows;
}

export async function getActiveTahunAkademik() {
  const { rows } = await query('SELECT * FROM tahun_akademik WHERE is_aktif = TRUE LIMIT 1');
  return rows[0] || null;
}

export async function listMataKuliah() {
  const { rows } = await query(`
    SELECT mk.*, ps.nama_prodi,
      COALESCE(
        json_agg(json_build_object('mk_id', pra.mk_prasyarat_id, 'kode_mk', mk2.kode_mk, 'nama_mk', mk2.nama_mk))
        FILTER (WHERE pra.mk_prasyarat_id IS NOT NULL), '[]'
      ) AS prasyarat
    FROM mata_kuliah mk
    JOIN program_studi ps ON ps.prodi_id = mk.prodi_id
    LEFT JOIN mata_kuliah_prasyarat pra ON pra.mk_id = mk.mk_id
    LEFT JOIN mata_kuliah mk2 ON mk2.mk_id = pra.mk_prasyarat_id
    GROUP BY mk.mk_id, ps.nama_prodi
    ORDER BY mk.semester_paket, mk.kode_mk
  `);
  return rows;
}

export async function listDosen() {
  const { rows } = await query(`
    SELECT d.dosen_id, d.user_id, d.prodi_id, d.nidn, d.nama_lengkap, d.gelar_depan, d.gelar_belakang,
           d.bidang_keahlian, u.email, u.username, ps.nama_prodi
    FROM dosen d
    JOIN users u ON u.user_id = d.user_id
    LEFT JOIN program_studi ps ON ps.prodi_id = d.prodi_id
    ORDER BY d.nama_lengkap
  `);
  return rows;
}

export async function listMahasiswa() {
  const { rows } = await query(`
    SELECT m.mahasiswa_id, m.user_id, m.prodi_id, m.dosen_wali_id, m.nim, m.nama_lengkap, m.angkatan,
           m.status_mahasiswa, u.email, u.username, ps.nama_prodi,
           dw.nama_lengkap AS nama_dosen_wali
    FROM mahasiswa m
    JOIN users u ON u.user_id = m.user_id
    LEFT JOIN program_studi ps ON ps.prodi_id = m.prodi_id
    LEFT JOIN dosen dw ON dw.dosen_id = m.dosen_wali_id
    ORDER BY m.nim
  `);
  return rows;
}
