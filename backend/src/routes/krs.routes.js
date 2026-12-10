
import { Router } from 'express';
import * as c from '../controllers/krs.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/saya', requireRole('mahasiswa'), c.getMyKrs);
router.post('/saya/details', requireRole('mahasiswa'), c.addDetail);
router.delete('/saya/details/:detailId', requireRole('mahasiswa'), c.removeDetail);
router.post('/saya/submit', requireRole('mahasiswa'), c.submit);

router.get('/pengajuan', requireRole('dosen'), c.listForPa);
router.patch('/:id/review', requireRole('dosen'), c.review);

router.get('/monitoring', requireRole('admin'), c.monitoring);
router.get('/:id/detail', requireRole('admin', 'dosen'), c.detailById);

export default router;
