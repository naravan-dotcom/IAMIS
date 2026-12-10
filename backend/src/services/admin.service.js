
import bcrypt from 'bcryptjs';
import { withTransaction } from '../config/db.js';
import * as repo from '../repositories/admin.repository.js';
import * as masterRepo from '../repositories/master.repository.js';

function httpError(status, message, details) { const e = new Error(message); e.status=status; if(details!==undefined)e.details=details; return e; }
const need = (cond, msg) => { if (!cond) throw httpError(400, msg); };

export const createProdi = async (d) => { need(d?.kode_prodi && d?.nama_prodi, 'kode_prodi dan nama_prodi wajib'); return repo.createProdi(d); };
export const updateProdi = async (id,d) => { const r=await repo.updateProdi(id,d); if(!r) throw httpError(404,'Prodi tidak ditemukan'); return r; };
export const deleteProdi = async (id) => { const ok=await repo.deleteProdi(id); if(!ok) throw httpError(404,'Prodi tidak ditemukan'); return {deleted:true}; };

export const createTahunAkademik = async (d) => {
  need(d?.kode_semester && d?.nama_semester, 'kode_semester dan nama_semester wajib');
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO tahun_akademik (kode_semester,nama_semester,is_aktif,tanggal_mulai,tanggal_selesai)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.kode_semester, d.nama_semester, !!d.is_aktif, d.tanggal_mulai || null, d.tanggal_selesai || null]
    );
    const row = rows[0];
    if (d.is_aktif) await repo.setTahunAktif(client, row.tahun_akademik_id);
    return row;
  });
};
export const updateTahunAkademik = async (id,d) => {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE tahun_akademik SET kode_semester=$2,nama_semester=$3,is_aktif=$4,tanggal_mulai=$5,tanggal_selesai=$6
       WHERE tahun_akademik_id=$1 RETURNING *`,
      [id, d.kode_semester, d.nama_semester, !!d.is_aktif, d.tanggal_mulai||null, d.tanggal_selesai||null]
    );
    if (!rows[0]) throw httpError(404,'Tahun akademik tidak ditemukan');
    if (d.is_aktif) await repo.setTahunAktif(client, id);
    return rows[0];
  });
};
export const activateTahunAkademik = async (id) => withTransaction(async (client) => {
  const row = await repo.setTahunAktif(client, id); if(!row) throw httpError(404,'Tahun akademik tidak ditemukan'); return row;
});
export const deleteTahunAkademik = async (id) => { const ok=await repo.deleteTahunAkademik(id); if(!ok) throw httpError(404,'Tahun akademik tidak ditemukan'); return {deleted:true}; };

export const createMataKuliah = async (d) => withTransaction(async (client) => {
  need(d?.prodi_id && d?.kode_mk && d?.nama_mk, 'prodi_id, kode_mk, nama_mk wajib');
  const row = await repo.createMataKuliah(client, d);
  await repo.replacePrasyarat(client, row.mk_id, d.prasyarat_mk_ids || []);
  return row;
});
export const updateMataKuliah = async (id,d) => withTransaction(async (client) => {
  const row = await repo.updateMataKuliah(client, id, d); if(!row) throw httpError(404,'Mata kuliah tidak ditemukan');
  await repo.replacePrasyarat(client, id, d.prasyarat_mk_ids || []);
  return row;
});
export const deleteMataKuliah = async (id) => { const ok=await repo.deleteMataKuliah(id); if(!ok) throw httpError(404,'Mata kuliah tidak ditemukan'); return {deleted:true}; };

async function hashPassword(pw) { return bcrypt.hash(String(pw), 10); }

export const createDosen = async (d) => withTransaction(async (client) => {
  need(d?.username && d?.email && d?.password && d?.nidn && d?.nama_lengkap, 'username,email,password,nidn,nama_lengkap wajib');
  const user = await repo.createUser(client, { username:d.username,email:d.email,password_hash:await hashPassword(d.password),role:'dosen',is_active:d.is_active });
  const dosen = await repo.createDosen(client, { ...d, user_id:user.user_id });
  return { ...dosen, username:user.username, email:user.email };
});
export const updateDosen = async (id,d) => withTransaction(async (client) => {
  const existing = await repo.getDosenById(id); if(!existing) throw httpError(404,'Dosen tidak ditemukan');
  await repo.updateUser(client, existing.user_id, { username:d.username, email:d.email, role:'dosen', is_active:d.is_active!==false, password_hash: d.password ? await hashPassword(d.password) : null });
  const row = await repo.updateDosen(client, id, d); return row;
});
export const deleteDosen = async (id) => withTransaction(async (client) => {
  const r = await repo.deleteDosen(client, id); if(!r) throw httpError(404,'Dosen tidak ditemukan');
  await repo.deleteUser(client, r.user_id); return {deleted:true};
});

export const createMahasiswa = async (d) => withTransaction(async (client) => {
  need(d?.username && d?.email && d?.password && d?.nim && d?.nama_lengkap && d?.prodi_id && d?.dosen_wali_id, 'field mahasiswa wajib belum lengkap');
  const user = await repo.createUser(client, { username:d.username,email:d.email,password_hash:await hashPassword(d.password),role:'mahasiswa',is_active:d.is_active });
  const mhs = await repo.createMahasiswa(client, { ...d, user_id:user.user_id });
  return { ...mhs, username:user.username, email:user.email };
});
export const updateMahasiswa = async (id,d) => withTransaction(async (client) => {
  const existing = await repo.getMahasiswaById(id); if(!existing) throw httpError(404,'Mahasiswa tidak ditemukan');
  await repo.updateUser(client, existing.user_id, { username:d.username, email:d.email, role:'mahasiswa', is_active:d.is_active!==false, password_hash: d.password ? await hashPassword(d.password) : null });
  return repo.updateMahasiswa(client, id, d);
});
export const deleteMahasiswa = async (id) => withTransaction(async (client) => {
  const r = await repo.deleteMahasiswa(client, id); if(!r) throw httpError(404,'Mahasiswa tidak ditemukan');
  await repo.deleteUser(client, r.user_id); return {deleted:true};
});
