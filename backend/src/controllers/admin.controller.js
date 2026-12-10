
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import * as svc from '../services/admin.service.js';

const id = (req) => Number(req.params.id);

export const createProdi = asyncHandler(async (req,res)=> ok(res, await svc.createProdi(req.body||{}), 'Prodi dibuat', 201));
export const updateProdi = asyncHandler(async (req,res)=> ok(res, await svc.updateProdi(id(req), req.body||{}), 'Prodi diperbarui'));
export const deleteProdi = asyncHandler(async (req,res)=> ok(res, await svc.deleteProdi(id(req)), 'Prodi dihapus'));

export const createTahunAkademik = asyncHandler(async (req,res)=> ok(res, await svc.createTahunAkademik(req.body||{}), 'Tahun akademik dibuat', 201));
export const updateTahunAkademik = asyncHandler(async (req,res)=> ok(res, await svc.updateTahunAkademik(id(req), req.body||{}), 'Tahun akademik diperbarui'));
export const activateTahunAkademik = asyncHandler(async (req,res)=> ok(res, await svc.activateTahunAkademik(id(req)), 'Tahun akademik diaktifkan'));
export const deleteTahunAkademik = asyncHandler(async (req,res)=> ok(res, await svc.deleteTahunAkademik(id(req)), 'Tahun akademik dihapus'));

export const createMataKuliah = asyncHandler(async (req,res)=> ok(res, await svc.createMataKuliah(req.body||{}), 'Mata kuliah dibuat', 201));
export const updateMataKuliah = asyncHandler(async (req,res)=> ok(res, await svc.updateMataKuliah(id(req), req.body||{}), 'Mata kuliah diperbarui'));
export const deleteMataKuliah = asyncHandler(async (req,res)=> ok(res, await svc.deleteMataKuliah(id(req)), 'Mata kuliah dihapus'));

export const createDosen = asyncHandler(async (req,res)=> ok(res, await svc.createDosen(req.body||{}), 'Dosen dibuat', 201));
export const updateDosen = asyncHandler(async (req,res)=> ok(res, await svc.updateDosen(id(req), req.body||{}), 'Dosen diperbarui'));
export const deleteDosen = asyncHandler(async (req,res)=> ok(res, await svc.deleteDosen(id(req)), 'Dosen dihapus'));

export const createMahasiswa = asyncHandler(async (req,res)=> ok(res, await svc.createMahasiswa(req.body||{}), 'Mahasiswa dibuat', 201));
export const updateMahasiswa = asyncHandler(async (req,res)=> ok(res, await svc.updateMahasiswa(id(req), req.body||{}), 'Mahasiswa diperbarui'));
export const deleteMahasiswa = asyncHandler(async (req,res)=> ok(res, await svc.deleteMahasiswa(id(req)), 'Mahasiswa dihapus'));
