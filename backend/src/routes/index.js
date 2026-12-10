
import { Router } from 'express';
import authRoutes from './auth.routes.js';
import masterRoutes from './master.routes.js';
import kelasRoutes from './kelas.routes.js';
import krsRoutes from './krs.routes.js';
import presensiRoutes from './presensi.routes.js';
import nilaiRoutes from './nilai.routes.js';
import adminRoutes from './admin.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import laporanRoutes from './laporan.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/master', masterRoutes);
router.use('/kelas', kelasRoutes);
router.use('/krs', krsRoutes);
router.use('/presensi', presensiRoutes);
router.use('/nilai', nilaiRoutes);
router.use('/admin', adminRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/laporan', laporanRoutes);

export default router;
