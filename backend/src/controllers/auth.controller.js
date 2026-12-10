import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import * as authService from '../services/auth.service.js';

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body || {});
  return ok(res, result, 'Login berhasil');
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.sub);
  return ok(res, { user }, 'Profil user berhasil diambil');
});
