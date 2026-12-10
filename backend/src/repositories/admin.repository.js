
import { query } from '../config/db.js';

export async function createProdi(data) {
  const { rows } = await query(
    `INSERT INTO program_studi (kode_prodi,nama_prodi,jenjang,fakultas) VALUES ($1,$2,$3,$4) RETURNING *`,
    [data.kode_prodi, data.nama_prodi, data.jenjang || 'S1', data.fakultas || null]
  ); return rows[0];
}
export async function updateProdi(id, data) {
  const { rows } = await query(
    `UPDATE program_studi SET kode_prodi=$2,nama_prodi=$3,jenjang=$4,fakultas=$5 WHERE prodi_id=$1 RETURNING *`,
    [id, data.kode_prodi, data.nama_prodi, data.jenjang || 'S1', data.fakultas || null]
  ); return rows[0] || null;
}
export async function deleteProdi(id) {
  const { rowCount } = await query('DELETE FROM program_studi WHERE prodi_id=$1', [id]); return rowCount>0;
}

export async function createTahunAkademik(data) {
  const { rows } = await query(
    `INSERT INTO tahun_akademik (kode_semester,nama_semester,is_aktif,tanggal_mulai,tanggal_selesai)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [data.kode_semester, data.nama_semester, !!data.is_aktif, data.tanggal_mulai || null, data.tanggal_selesai || null]
  ); return rows[0];
}
export async function updateTahunAkademik(id, data) {
  const { rows } = await query(
    `UPDATE tahun_akademik SET kode_semester=$2,nama_semester=$3,is_aktif=$4,tanggal_mulai=$5,tanggal_selesai=$6
     WHERE tahun_akademik_id=$1 RETURNING *`,
    [id, data.kode_semester, data.nama_semester, !!data.is_aktif, data.tanggal_mulai || null, data.tanggal_selesai || null]
  ); return rows[0] || null;
}
export async function setTahunAktif(client, id) {
  await client.query('UPDATE tahun_akademik SET is_aktif = FALSE WHERE is_aktif = TRUE');
  const { rows } = await client.query('UPDATE tahun_akademik SET is_aktif = TRUE WHERE tahun_akademik_id=$1 RETURNING *', [id]);
  return rows[0] || null;
}
export async function deleteTahunAkademik(id) {
  const { rowCount } = await query('DELETE FROM tahun_akademik WHERE tahun_akademik_id=$1', [id]); return rowCount>0;
}

export async function createMataKuliah(client, data) {
  const { rows } = await client.query(
    `INSERT INTO mata_kuliah (prodi_id,kode_mk,nama_mk,sks,semester_paket,jenis_mk)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [data.prodi_id, data.kode_mk, data.nama_mk, data.sks, data.semester_paket, data.jenis_mk || 'wajib']
  ); return rows[0];
}
export async function replacePrasyarat(client, mkId, prasyaratIds=[]) {
  await client.query('DELETE FROM mata_kuliah_prasyarat WHERE mk_id=$1', [mkId]);
  for (const pid of prasyaratIds) {
    if (Number(pid) === Number(mkId)) continue;
    await client.query('INSERT INTO mata_kuliah_prasyarat (mk_id,mk_prasyarat_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [mkId, pid]);
  }
}
export async function updateMataKuliah(client, id, data) {
  const { rows } = await client.query(
    `UPDATE mata_kuliah SET prodi_id=$2,kode_mk=$3,nama_mk=$4,sks=$5,semester_paket=$6,jenis_mk=$7 WHERE mk_id=$1 RETURNING *`,
    [id, data.prodi_id, data.kode_mk, data.nama_mk, data.sks, data.semester_paket, data.jenis_mk || 'wajib']
  ); return rows[0] || null;
}
export async function deleteMataKuliah(id) {
  const { rowCount } = await query('DELETE FROM mata_kuliah WHERE mk_id=$1', [id]); return rowCount>0;
}

export async function createUser(client, data) {
  const { rows } = await client.query(
    `INSERT INTO users (username,email,password_hash,role,is_active) VALUES ($1,$2,$3,$4,$5) RETURNING user_id,username,email,role,is_active`,
    [data.username, data.email, data.password_hash, data.role, data.is_active !== false]
  ); return rows[0];
}
export async function updateUser(client, userId, data) {
  const fields = ['username=$2','email=$3','role=$4','is_active=$5'];
  const vals = [userId, data.username, data.email, data.role, data.is_active !== false];
  if (data.password_hash) { fields.push(`password_hash=$${vals.length+1}`); vals.push(data.password_hash); }
  const { rows } = await client.query(`UPDATE users SET ${fields.join(', ')} WHERE user_id=$1 RETURNING user_id,username,email,role,is_active`, vals);
  return rows[0] || null;
}

export async function createDosen(client, data) {
  const { rows } = await client.query(
    `INSERT INTO dosen (user_id,prodi_id,nidn,nama_lengkap,gelar_depan,gelar_belakang,bidang_keahlian,no_telepon)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [data.user_id, data.prodi_id, data.nidn, data.nama_lengkap, data.gelar_depan||'', data.gelar_belakang||null, data.bidang_keahlian||null, data.no_telepon||null]
  ); return rows[0];
}
export async function updateDosen(client, id, data) {
  const { rows } = await client.query(
    `UPDATE dosen SET prodi_id=$2,nidn=$3,nama_lengkap=$4,gelar_depan=$5,gelar_belakang=$6,bidang_keahlian=$7,no_telepon=$8
     WHERE dosen_id=$1 RETURNING *`,
    [id, data.prodi_id, data.nidn, data.nama_lengkap, data.gelar_depan||'', data.gelar_belakang||null, data.bidang_keahlian||null, data.no_telepon||null]
  ); return rows[0] || null;
}
export async function getDosenById(id) {
  const { rows } = await query('SELECT * FROM dosen WHERE dosen_id=$1', [id]); return rows[0] || null;
}
export async function deleteDosen(client, id) {
  const { rows } = await client.query('DELETE FROM dosen WHERE dosen_id=$1 RETURNING user_id', [id]); return rows[0] || null;
}

export async function createMahasiswa(client, data) {
  const { rows } = await client.query(
    `INSERT INTO mahasiswa (user_id,prodi_id,dosen_wali_id,nim,nama_lengkap,angkatan,status_mahasiswa)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [data.user_id, data.prodi_id, data.dosen_wali_id, data.nim, data.nama_lengkap, data.angkatan, data.status_mahasiswa || 'aktif']
  ); return rows[0];
}
export async function updateMahasiswa(client, id, data) {
  const { rows } = await client.query(
    `UPDATE mahasiswa SET prodi_id=$2,dosen_wali_id=$3,nim=$4,nama_lengkap=$5,angkatan=$6,status_mahasiswa=$7
     WHERE mahasiswa_id=$1 RETURNING *`,
    [id, data.prodi_id, data.dosen_wali_id, data.nim, data.nama_lengkap, data.angkatan, data.status_mahasiswa || 'aktif']
  ); return rows[0] || null;
}
export async function getMahasiswaById(id) {
  const { rows } = await query('SELECT * FROM mahasiswa WHERE mahasiswa_id=$1', [id]); return rows[0] || null;
}
export async function deleteMahasiswa(client, id) {
  const { rows } = await client.query('DELETE FROM mahasiswa WHERE mahasiswa_id=$1 RETURNING user_id', [id]); return rows[0] || null;
}
export async function deleteUser(client, userId) {
  await client.query('DELETE FROM users WHERE user_id=$1', [userId]);
}
