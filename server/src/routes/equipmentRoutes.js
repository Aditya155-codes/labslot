import { Router } from 'express';
import {
  createEquipment,
  listEquipment,
  repairEquipment,
  reportDamage,
} from '../controllers/equipmentController.js';
import { requireAdmin, verifyToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listEquipment);
router.post('/', verifyToken, requireAdmin, createEquipment);
router.patch('/:id/report', verifyToken, reportDamage);
router.patch('/:id/repair', verifyToken, requireAdmin, repairEquipment);

export default router;
