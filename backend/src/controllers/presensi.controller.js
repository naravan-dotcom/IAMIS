
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, fail } from '../utils/http.js';
import * as svc from '../services/presensi.service.js';

export const listPeserta = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id; if (!dosenId) return fail(res,403,'Akun dosen tidak valid');
  return ok(res, await svc.getKelasPeserta(dosenId, Number(req.params.kelasId)), 'Peserta kelas');
});

export const getPresensiKelas = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id; if (!dosenId) return fail(res,403,'Akun dosen tidak valid');
  return ok(res, await svc.getPresensiKelas(dosenId, Number(req.params.kelasId)), 'Presensi kelas');
});

export const inputPresensi = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id; if (!dosenId) return fail(res,403,'Akun dosen tidak valid');
  return ok(res, await svc.inputPresensiBatch(dosenId, Number(req.params.kelasId), req.body || {}), 'Presensi disimpan');
});

export const rekap = asyncHandler(async (req, res) => {
  return ok(res, await svc.rekapPresensi(req.query.tahun_akademik_id), 'Rekap presensi');
});
