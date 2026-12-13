
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  createBookingController,
  getMyBookingsController,
  cancelBookingController,
} from '../controllers/booking.controller';

const router = Router();

router.get('/my', authenticate, getMyBookingsController);
router.patch('/:id/cancel', authenticate, cancelBookingController);
router.post('/', authenticate, createBookingController);

export default router;
