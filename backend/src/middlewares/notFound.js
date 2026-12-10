import { fail } from '../utils/http.js';

export function notFound(req, res) {
  return fail(res, 404, `Route tidak ditemukan: ${req.method} ${req.originalUrl}`);
}
