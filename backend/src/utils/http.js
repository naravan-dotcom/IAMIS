export function ok(res, data, message = 'OK', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function fail(res, status, message, details = undefined) {
  const payload = { success: false, message };
  if (details !== undefined) payload.details = details;
  return res.status(status).json(payload);
}
