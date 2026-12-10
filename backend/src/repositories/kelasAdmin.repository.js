
import { query } from '../config/db.js';

export async function createKelas(client, data) {
  const { rows } = await client.query(
    `INSERT INTO kelas (mk_id,dosen_id,tahun_akademik_id,nama_kelas,kuota) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [data.mk_id, data.dosen_id, data.tahun_akademik_id, data.nama_kelas, data.kuota]
  ); return rows[0];
}
export async function updateKelas(client, id, data) {
  const { rows } = await client.query(
    `UPDATE kelas SET mk_id=$2,dosen_id=$3,tahun_akademik_id=$4,nama_kelas=$5,kuota=$6 WHERE kelas_id=$1 RETURNING *`,
    [id, data.mk_id, data.dosen_id, data.tahun_akademik_id, data.nama_kelas, data.kuota]
  ); return rows[0] || null;
}
export async function deleteKelas(id) {
  const { rowCount } = await query('DELETE FROM kelas WHERE kelas_id=$1', [id]); return rowCount>0;
}
export async function getKelasById(client, id) {
  const { rows } = await client.query('SELECT * FROM kelas WHERE kelas_id=$1 FOR UPDATE', [id]);
  return rows[0] || null;
}

export async function replaceJadwal(client, kelasId, jadwalList=[]) {
  await client.query('DELETE FROM jadwal_kuliah WHERE kelas_id=$1', [kelasId]);
  const out = [];
  for (const j of jadwalList) {
    const { rows } = await client.query(
      `INSERT INTO jadwal_kuliah (kelas_id,hari,jam_mulai,jam_selesai,ruangan)
       VALUES ($1,$2,$3,$4,$5) RETURNING jadwal_id,kelas_id,hari,to_char(jam_mulai,'HH24:MI') as jam_mulai,to_char(jam_selesai,'HH24:MI') as jam_selesai,ruangan`,
      [kelasId, j.hari, j.jam_mulai, j.jam_selesai, j.ruangan]
    );
    out.push(rows[0]);
  }
  return out;
}

export async function findBentrokRuang(client, { tahunAkademikId, hari, jamMulai, jamSelesai, ruangan, excludeKelasId=null }) {
  const params = [tahunAkademikId, hari, jamMulai, jamSelesai, ruangan];
  let sql = `
    SELECT jk.*, k.nama_kelas, mk.kode_mk, mk.nama_mk
    FROM jadwal_kuliah jk
    JOIN kelas k ON k.kelas_id = jk.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = k.mk_id
    WHERE k.tahun_akademik_id=$1 AND jk.hari=$2
      AND jk.jam_mulai < $4::time AND $3::time < jk.jam_selesai
      AND LOWER(jk.ruangan)=LOWER($5)`;
  if (excludeKelasId) { params.push(excludeKelasId); sql += ` AND k.kelas_id <> $6`; }
  sql += ' LIMIT 1';
  const { rows } = await client.query(sql, params);
  return rows[0] || null;
}

export async function findBentrokDosen(client, { tahunAkademikId, dosenId, hari, jamMulai, jamSelesai, excludeKelasId=null }) {
  const params = [tahunAkademikId, dosenId, hari, jamMulai, jamSelesai];
  let sql = `
    SELECT jk.*, k.nama_kelas, mk.kode_mk, mk.nama_mk
    FROM jadwal_kuliah jk
    JOIN kelas k ON k.kelas_id = jk.kelas_id
    JOIN mata_kuliah mk ON mk.mk_id = k.mk_id
    WHERE k.tahun_akademik_id=$1 AND k.dosen_id=$2 AND jk.hari=$3
      AND jk.jam_mulai < $5::time AND $4::time < jk.jam_selesai`;
  if (excludeKelasId) { params.push(excludeKelasId); sql += ` AND k.kelas_id <> $6`; }
  sql += ' LIMIT 1';
  const { rows } = await client.query(sql, params);
  return rows[0] || null;
}
