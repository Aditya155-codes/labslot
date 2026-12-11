import { Router } from 'express';
import {
  createBooking,
  decideBooking,
  getAvailability,
  getBookingStats,
  listBookings,
} from '../controllers/bookingController.js';
import {
  requireAdmin,
  requireStudent,
  verifyToken,
} from '../middleware/authMiddleware.js';

const router = Router();

router.get('/stats', verifyToken, requireAdmin, getBookingStats);
router.get('/availability', verifyToken, getAvailability);
router.get('/', verifyToken, listBookings);
router.post('/', verifyToken, requireStudent, createBooking);
router.patch('/:id/decision', verifyToken, requireAdmin, decideBooking);

export default router;
