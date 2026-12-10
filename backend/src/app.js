import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { checkDbConnection } from './config/db.js';
import { requireAuth, requireRole } from './middlewares/auth.js';
import { ok, fail } from './utils/http.js';

const app = express();

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  const db = { connected: false };
  try {
    db.connected = await checkDbConnection();
  } catch (err) {
    db.connected = false;
    db.error = err.message;
  }

  const payload = {
    status: db.connected ? 'ok' : 'degraded',
    service: 'iamis-backend',
    timestamp: new Date().toISOString(),
    db,
  };

  return db.connected ? ok(res, payload, 'Service healthy') : fail(res, 503, 'Service degraded', payload);
});

app.use('/api', routes);

// Protected ping endpoints (RBAC smoke test)
app.get('/api/admin/ping', requireAuth, requireRole('admin'), (_req, res) => ok(res, { pong: true }, 'Admin access OK'));
app.get('/api/dosen/ping', requireAuth, requireRole('dosen'), (_req, res) => ok(res, { pong: true }, 'Dosen access OK'));
app.get('/api/mahasiswa/ping', requireAuth, requireRole('mahasiswa'), (_req, res) => ok(res, { pong: true }, 'Mahasiswa access OK'));

app.use(notFound);
app.use(errorHandler);

export default app;
