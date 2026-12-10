
import { query } from '../config/db.js';

export async function listKelasPesertaForDosen(dosenId, kelasId) {
  const { rows } = await query(`
    SELECT kd.krs_detail_id, m.mahasiswa_id, m.nim, m.nama_lengkap,
           k.krs_id, k.status_krs
    FROM krs_detail kd
    JOIN krs k ON k.krs_id = kd.krs_id
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    WHERE kd.kelas_id = $1 AND kl.dosen_id = $2 AND k.status_krs IN ('diajukan','disetujui')
    ORDER BY m.nim
  `, [kelasId, dosenId]);
  return rows;
}

export async function getPresensiByKelas(dosenId, kelasId) {
  const { rows } = await query(`
    SELECT p.presensi_id, p.krs_detail_id, p.pertemuan_ke, to_char(p.tanggal_pertemuan,'YYYY-MM-DD') AS tanggal_pertemuan,
           p.status_kehadiran, p.keterangan,
           m.nim, m.nama_lengkap
    FROM presensi p
    JOIN krs_detail kd ON kd.krs_detail_id = p.krs_detail_id
    JOIN krs k ON k.krs_id = kd.krs_id
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    WHERE kd.kelas_id = $1 AND kl.dosen_id = $2
    ORDER BY p.pertemuan_ke, m.nim
  `, [kelasId, dosenId]);
  return rows;
}

export async function upsertPresensi(client, { krsDetailId, pertemuanKe, tanggalPertemuan, statusKehadiran, keterangan }) {
  const { rows } = await client.query(`
    INSERT INTO presensi (krs_detail_id, pertemuan_ke, tanggal_pertemuan, status_kehadiran, keterangan)
    VALUES ($1,$2,$3,$4,$5)
    ON CONFLICT (krs_detail_id, pertemuan_ke)
    DO UPDATE SET tanggal_pertemuan = EXCLUDED.tanggal_pertemuan,
                  status_kehadiran = EXCLUDED.status_kehadiran,
                  keterangan = EXCLUDED.keterangan
    RETURNING presensi_id, krs_detail_id, pertemuan_ke, to_char(tanggal_pertemuan,'YYYY-MM-DD') AS tanggal_pertemuan, status_kehadiran, keterangan
  `, [krsDetailId, pertemuanKe, tanggalPertemuan, statusKehadiran, keterangan || null]);
  return rows[0];
}

export async function assertDosenOwnsKelas(client, dosenId, kelasId) {
  const { rows } = await client.query('SELECT kelas_id FROM kelas WHERE kelas_id = $1 AND dosen_id = $2 LIMIT 1', [kelasId, dosenId]);
  return !!rows[0];
}

export async function getKrsDetailInKelas(client, krsDetailId, kelasId) {
  const { rows } = await client.query(
    'SELECT krs_detail_id FROM krs_detail WHERE krs_detail_id = $1 AND kelas_id = $2 LIMIT 1',
    [krsDetailId, kelasId]
  );
  return rows[0] || null;
}

export async function rekapPresensiByKelas(tahunAkademikId) {
  const { rows } = await query(`
    SELECT kl.kelas_id, mk.kode_mk, mk.nama_mk, kl.nama_kelas,
           d.nama_lengkap AS nama_dosen,
           COUNT(p.presensi_id)::int AS total_log,
           COUNT(*) FILTER (WHERE p.status_kehadiran='hadir')::int AS hadir,
           COUNT(*) FILTER (WHERE p.status_kehadiran='izin')::int AS izin,
           COUNT(*) FILTER (WHERE p.status_kehadiran='sakit')::int AS sakit,
           COUNT(*) FILTER (WHERE p.status_kehadiran='alpa')::int AS alpa
    FROM kelas kl
    JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
    JOIN dosen d ON d.dosen_id = kl.dosen_id
    LEFT JOIN krs_detail kd ON kd.kelas_id = kl.kelas_id
    LEFT JOIN presensi p ON p.krs_detail_id = kd.krs_detail_id
    WHERE kl.tahun_akademik_id = $1
    GROUP BY kl.kelas_id, mk.kode_mk, mk.nama_mk, kl.nama_kelas, d.nama_lengkap
    ORDER BY mk.kode_mk, kl.nama_kelas
  `, [tahunAkademikId]);
  return rows;
}
