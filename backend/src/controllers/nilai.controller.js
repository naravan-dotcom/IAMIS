
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, fail } from '../utils/http.js';
import * as svc from '../services/nilai.service.js';

export const listNilaiKelas = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id; if (!dosenId) return fail(res,403,'Akun dosen tidak valid');
  return ok(res, await svc.listNilaiKelas(dosenId, Number(req.params.kelasId)), 'Daftar nilai kelas');
});

export const inputNilai = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id; if (!dosenId) return fail(res,403,'Akun dosen tidak valid');
  return ok(res, await svc.inputNilai(dosenId, Number(req.params.kelasId), Number(req.params.krsDetailId), req.body || {}), 'Nilai disimpan');
});

export const getKhsSaya = asyncHandler(async (req, res) => {
  const mahasiswaId = req.user?.mahasiswa_id; if (!mahasiswaId) return fail(res,403,'Akun mahasiswa tidak valid');
  return ok(res, await svc.getKhsMahasiswa(mahasiswaId, req.query.tahun_akademik_id), 'KHS mahasiswa');
});

export const rekap = asyncHandler(async (req, res) => {
  return ok(res, await svc.rekapNilai(req.query.tahun_akademik_id), 'Rekap nilai');
});
