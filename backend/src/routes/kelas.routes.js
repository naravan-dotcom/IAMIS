
import { Router } from 'express';
import * as c from '../controllers/kelas.controller.js';
import * as admin from '../controllers/kelasAdmin.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', requireRole('admin', 'dosen', 'mahasiswa'), c.listKelas);
router.get('/saya', requireRole('dosen'), c.listKelasSaya);
router.post('/', requireRole('admin'), admin.createKelas);
router.put('/:id', requireRole('admin'), admin.updateKelas);
router.delete('/:id', requireRole('admin'), admin.deleteKelas);

export default router;
