
import { Router } from 'express';
import * as c from '../controllers/master.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/prodi', requireRole('admin', 'dosen', 'mahasiswa'), c.listProdi);
router.get('/tahun-akademik', requireRole('admin', 'dosen', 'mahasiswa'), c.listTahunAkademik);
router.get('/tahun-akademik/aktif', requireRole('admin', 'dosen', 'mahasiswa'), c.getActiveTahunAkademik);
router.get('/mata-kuliah', requireRole('admin', 'dosen', 'mahasiswa'), c.listMataKuliah);
router.get('/dosen', requireRole('admin'), c.listDosen);
router.get('/mahasiswa', requireRole('admin'), c.listMahasiswa);

export default router;
