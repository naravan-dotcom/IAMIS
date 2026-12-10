
import { Router } from 'express';
import * as c from '../controllers/laporan.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin','dosen'));

router.get('/krs', c.rekapKrs);
router.get('/nilai', c.rekapNilai);
router.get('/presensi', c.rekapPresensi);
router.get('/export', c.exportCsv);

export default router;
