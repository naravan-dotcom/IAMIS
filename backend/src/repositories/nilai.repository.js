
import { query } from '../config/db.js';

export async function listNilaiByKelas(dosenId, kelasId) {
  const { rows } = await query(`
    SELECT kd.krs_detail_id, m.nim, m.nama_lengkap,
           n.nilai_tugas, n.nilai_uts, n.nilai_uas, n.nilai_akhir, n.nilai_huruf, n.bobot
    FROM krs_detail kd
    JOIN krs k ON k.krs_id = kd.krs_id
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    LEFT JOIN nilai n ON n.krs_detail_id = kd.krs_detail_id
    WHERE kd.kelas_id = $1 AND kl.dosen_id = $2 AND k.status_krs IN ('diajukan','disetujui')
    ORDER BY m.nim
  `, [kelasId, dosenId]);
  return rows;
}

export async function upsertNilai(client, { krsDetailId, nilaiTugas, nilaiUts, nilaiUas, nilaiAkhir, nilaiHuruf, bobot }) {
  const { rows } = await client.query(`
    INSERT INTO nilai (krs_detail_id, nilai_tugas, nilai_uts, nilai_uas, nilai_akhir, nilai_huruf, bobot)
    VALUES ($1,$2,$3,$4,$5,$6,$7)
    ON CONFLICT (krs_detail_id)
    DO UPDATE SET nilai_tugas=EXCLUDED.nilai_tugas, nilai_uts=EXCLUDED.nilai_uts, nilai_uas=EXCLUDED.nilai_uas,
                  nilai_akhir=EXCLUDED.nilai_akhir, nilai_huruf=EXCLUDED.nilai_huruf, bobot=EXCLUDED.bobot,
                  updated_at=NOW()
    RETURNING *
  `, [krsDetailId, nilaiTugas, nilaiUts, nilaiUas, nilaiAkhir, nilaiHuruf, bobot]);
  return rows[0];
}

export async function getKhsByMahasiswaSemester(mahasiswaId, tahunAkademikId) {
  const { rows } = await query(`
    SELECT kd.krs_detail_id, mk.kode_mk, mk.nama_mk, mk.sks, kl.nama_kelas,
           n.nilai_tugas, n.nilai_uts, n.nilai_uas, n.nilai_akhir, n.nilai_huruf, n.bobot
    FROM krs k
    JOIN krs_detail kd ON kd.krs_id = k.krs_id
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
    LEFT JOIN nilai n ON n.krs_detail_id = kd.krs_detail_id
    WHERE k.mahasiswa_id = $1 AND k.tahun_akademik_id = $2
    ORDER BY mk.kode_mk
  `, [mahasiswaId, tahunAkademikId]);
  return rows;
}

export async function getIpkKumulatif(mahasiswaId) {
  const { rows } = await query(`
    SELECT COALESCE(SUM(mk.sks),0)::int AS total_sks,
           COALESCE(SUM(mk.sks * n.bobot),0)::numeric(10,2) AS total_mutu
    FROM krs k
    JOIN krs_detail kd ON kd.krs_id = k.krs_id
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
    JOIN nilai n ON n.krs_detail_id = kd.krs_detail_id
    WHERE k.mahasiswa_id = $1 AND k.status_krs = 'disetujui' AND n.nilai_huruf IS NOT NULL
  `, [mahasiswaId]);
  const r = rows[0] || { total_sks: 0, total_mutu: 0 };
  const totalSks = Number(r.total_sks || 0);
  const totalMutu = Number(r.total_mutu || 0);
  const ipk = totalSks > 0 ? (totalMutu / totalSks) : 0;
  return { total_sks: totalSks, total_mutu: totalMutu, ipk: Number(ipk.toFixed(2)) };
}

export async function getRekapNilai(tahunAkademikId) {
  const { rows } = await query(`
    SELECT m.nim, m.nama_lengkap, mk.kode_mk, mk.nama_mk, kl.nama_kelas,
           n.nilai_tugas, n.nilai_uts, n.nilai_uas, n.nilai_akhir, n.nilai_huruf, n.bobot,
           k.status_krs
    FROM krs_detail kd
    JOIN krs k ON k.krs_id = kd.krs_id
    JOIN mahasiswa m ON m.mahasiswa_id = k.mahasiswa_id
    JOIN kelas kl ON kl.kelas_id = kd.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = kl.mk_id
    LEFT JOIN nilai n ON n.krs_detail_id = kd.krs_detail_id
    WHERE k.tahun_akademik_id = $1
    ORDER BY m.nim, mk.kode_mk
  `, [tahunAkademikId]);
  return rows;
}
