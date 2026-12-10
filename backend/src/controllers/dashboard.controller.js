
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import * as svc from '../services/dashboard.service.js';

export const getDashboard = asyncHandler(async (req,res)=> ok(res, await svc.getDashboard(req.user), 'Dashboard'));
