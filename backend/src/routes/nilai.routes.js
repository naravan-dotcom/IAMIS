
import { Router } from 'express';
import * as c from '../controllers/nilai.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/kelas/:kelasId', requireRole('dosen'), c.listNilaiKelas);
router.put('/kelas/:kelasId/detail/:krsDetailId', requireRole('dosen'), c.inputNilai);
router.get('/khs-saya', requireRole('mahasiswa'), c.getKhsSaya);
router.get('/rekap', requireRole('admin', 'dosen'), c.rekap);

export default router;
