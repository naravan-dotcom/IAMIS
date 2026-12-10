import { query } from '../config/db.js';

export async function findUserByIdentifier(identifier) {
  const sql = `
    SELECT
      u.user_id, u.username, u.email, u.password_hash, u.role, u.is_active,
      m.mahasiswa_id, m.nim, m.nama_lengkap AS nama_mahasiswa, m.status_mahasiswa, m.dosen_wali_id,
      d.dosen_id, d.nidn, d.nama_lengkap AS nama_dosen,
      COALESCE(m.nama_lengkap, d.nama_lengkap, u.username) AS nama_lengkap
    FROM users u
    LEFT JOIN mahasiswa m ON m.user_id = u.user_id
    LEFT JOIN dosen d ON d.user_id = u.user_id
    WHERE (LOWER(u.username) = LOWER($1) OR LOWER(u.email) = LOWER($1))
    LIMIT 1
  `;
  const result = await query(sql, [identifier]);
  return result.rows[0] || null;
}

export async function findUserById(userId) {
  const sql = `
    SELECT
      u.user_id, u.username, u.email, u.role, u.is_active,
      m.mahasiswa_id, m.nim, m.nama_lengkap AS nama_mahasiswa, m.status_mahasiswa, m.dosen_wali_id,
      d.dosen_id, d.nidn, d.nama_lengkap AS nama_dosen,
      COALESCE(m.nama_lengkap, d.nama_lengkap, u.username) AS nama_lengkap
    FROM users u
    LEFT JOIN mahasiswa m ON m.user_id = u.user_id
    LEFT JOIN dosen d ON d.user_id = u.user_id
    WHERE u.user_id = $1
    LIMIT 1
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || null;
}
