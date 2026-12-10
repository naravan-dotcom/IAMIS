
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, fail } from '../utils/http.js';
import * as svc from '../services/krs.service.js';

function requireMahasiswa(req, res) {
  const mahasiswaId = req.user?.mahasiswa_id;
  if (!mahasiswaId) {
    fail(res, 403, 'Akun mahasiswa tidak valid');
    return null;
  }
  return mahasiswaId;
}

export const getMyKrs = asyncHandler(async (req, res) => {
  const mahasiswaId = requireMahasiswa(req, res); if (!mahasiswaId) return;
  return ok(res, await svc.getMyKrs(mahasiswaId), 'KRS mahasiswa');
});

export const addDetail = asyncHandler(async (req, res) => {
  const mahasiswaId = requireMahasiswa(req, res); if (!mahasiswaId) return;
  const kelasId = Number(req.body?.kelas_id);
  if (!kelasId) return fail(res, 400, 'kelas_id wajib diisi');
  return ok(res, await svc.addKelasToKrs(mahasiswaId, kelasId), 'Kelas ditambahkan ke KRS');
});

export const removeDetail = asyncHandler(async (req, res) => {
  const mahasiswaId = requireMahasiswa(req, res); if (!mahasiswaId) return;
  const detailId = Number(req.params.detailId);
  if (!detailId) return fail(res, 400, 'detailId tidak valid');
  return ok(res, await svc.removeKelasFromKrs(mahasiswaId, detailId), 'Detail KRS dihapus');
});

export const submit = asyncHandler(async (req, res) => {
  const mahasiswaId = requireMahasiswa(req, res); if (!mahasiswaId) return;
  return ok(res, await svc.submitMyKrs(mahasiswaId), 'KRS berhasil diajukan');
});

export const listForPa = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id;
  if (!dosenId) return fail(res, 403, 'Akun dosen tidak valid');
  return ok(res, await svc.listKrsForPa(dosenId, req.query.tahun_akademik_id), 'Daftar KRS bimbingan');
});

export const review = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id;
  if (!dosenId) return fail(res, 403, 'Akun dosen tidak valid');
  const krsId = Number(req.params.id);
  const { action, catatan_pa } = req.body || {};
  if (!krsId) return fail(res, 400, 'id KRS tidak valid');
  return ok(res, await svc.reviewKrsByPa({ dosenId, krsId, action, catatanPa: catatan_pa }), 'KRS berhasil diproses');
});

export const monitoring = asyncHandler(async (req, res) => {
  return ok(res, await svc.listKrsMonitoring(req.query.tahun_akademik_id), 'Monitoring KRS');
});

export const detailById = asyncHandler(async (req, res) => {
  const krsId = Number(req.params.id);
  if (!krsId) return fail(res, 400, 'id KRS tidak valid');
  return ok(res, await svc.getKrsDetailById(req.user, krsId), 'Detail KRS');
});
