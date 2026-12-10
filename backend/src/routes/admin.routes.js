
import { Router } from 'express';
import * as c from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.post('/prodi', c.createProdi);
router.put('/prodi/:id', c.updateProdi);
router.delete('/prodi/:id', c.deleteProdi);

router.post('/tahun-akademik', c.createTahunAkademik);
router.put('/tahun-akademik/:id', c.updateTahunAkademik);
router.patch('/tahun-akademik/:id/activate', c.activateTahunAkademik);
router.delete('/tahun-akademik/:id', c.deleteTahunAkademik);

router.post('/mata-kuliah', c.createMataKuliah);
router.put('/mata-kuliah/:id', c.updateMataKuliah);
router.delete('/mata-kuliah/:id', c.deleteMataKuliah);

router.post('/dosen', c.createDosen);
router.put('/dosen/:id', c.updateDosen);
router.delete('/dosen/:id', c.deleteDosen);

router.post('/mahasiswa', c.createMahasiswa);
router.put('/mahasiswa/:id', c.updateMahasiswa);
router.delete('/mahasiswa/:id', c.deleteMahasiswa);

export default router;
