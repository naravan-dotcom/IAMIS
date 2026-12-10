
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import * as svc from '../services/master.service.js';

export const listProdi = asyncHandler(async (_req, res) => ok(res, await svc.listProdi(), 'Daftar prodi'));
export const listTahunAkademik = asyncHandler(async (_req, res) => ok(res, await svc.listTahunAkademik(), 'Daftar tahun akademik'));
export const getActiveTahunAkademik = asyncHandler(async (_req, res) => ok(res, await svc.getActiveTahunAkademik(), 'Tahun akademik aktif'));
export const listMataKuliah = asyncHandler(async (_req, res) => ok(res, await svc.listMataKuliah(), 'Daftar mata kuliah'));
export const listDosen = asyncHandler(async (_req, res) => ok(res, await svc.listDosen(), 'Daftar dosen'));
export const listMahasiswa = asyncHandler(async (_req, res) => ok(res, await svc.listMahasiswa(), 'Daftar mahasiswa'));
