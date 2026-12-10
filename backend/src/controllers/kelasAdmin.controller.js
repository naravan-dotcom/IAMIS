
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import * as svc from '../services/kelasAdmin.service.js';

export const createKelas = asyncHandler(async (req,res)=> ok(res, await svc.createKelas(req.body||{}), 'Kelas dibuat', 201));
export const updateKelas = asyncHandler(async (req,res)=> ok(res, await svc.updateKelas(Number(req.params.id), req.body||{}), 'Kelas diperbarui'));
export const deleteKelas = asyncHandler(async (req,res)=> ok(res, await svc.deleteKelas(Number(req.params.id)), 'Kelas dihapus'));
