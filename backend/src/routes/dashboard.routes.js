
import { Router } from 'express';
import * as c from '../controllers/dashboard.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', requireRole('admin','dosen','mahasiswa'), c.getDashboard);
export default router;
