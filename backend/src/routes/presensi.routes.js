
import { Router } from 'express';
import * as c from '../controllers/presensi.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/kelas/:kelasId/peserta', requireRole('dosen'), c.listPeserta);
router.get('/kelas/:kelasId', requireRole('dosen'), c.getPresensiKelas);
router.post('/kelas/:kelasId', requireRole('dosen'), c.inputPresensi);
router.get('/rekap', requireRole('admin', 'dosen'), c.rekap);

export default router;
