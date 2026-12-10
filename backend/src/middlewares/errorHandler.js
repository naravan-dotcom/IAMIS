import { fail } from '../utils/http.js';

export function errorHandler(err, _req, res, _next) {
  console.error('[error]', err);

  if (err?.code === '23505') {
    return fail(res, 409, 'Data duplikat (unique constraint)', err.detail);
  }
  if (err?.code === '23503') {
    return fail(res, 400, 'Referensi data tidak valid (foreign key)', err.detail);
  }
  if (err?.code === '23514') {
    return fail(res, 400, 'Data melanggar constraint', err.detail);
  }

  const status = err.status || 500;
  const message = err.message || 'Internal server error';
  return fail(res, status, message);
}
