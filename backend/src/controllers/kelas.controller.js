
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, fail } from '../utils/http.js';
import * as svc from '../services/kelas.service.js';

export const listKelas = asyncHandler(async (req, res) => {
  const data = await svc.listKelas(req.query.tahun_akademik_id);
  return ok(res, data, 'Daftar kelas');
});

export const listKelasSaya = asyncHandler(async (req, res) => {
  const dosenId = req.user?.dosen_id;
  if (!dosenId) return fail(res, 403, 'Akun dosen tidak valid');
  const data = await svc.listKelasDosen(dosenId, req.query.tahun_akademik_id);
  return ok(res, data, 'Daftar kelas dosen');
});
