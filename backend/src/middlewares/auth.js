import { verifyToken } from '../utils/auth.js';
import { fail } from '../utils/http.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return fail(res, 401, 'Unauthorized: token tidak ditemukan');
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch (_err) {
    return fail(res, 401, 'Unauthorized: token tidak valid atau kedaluwarsa');
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, 401, 'Unauthorized');
    if (!roles.includes(req.user.role)) {
      return fail(res, 403, 'Forbidden: Anda tidak memiliki akses ke resource ini');
    }
    return next();
  };
}
