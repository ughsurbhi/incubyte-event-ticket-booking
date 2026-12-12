
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  createBookingController,
  getMyBookingsController,
} from '../controllers/booking.controller';

const router = Router();

router.get('/my', authenticate, getMyBookingsController);
router.post('/', authenticate, createBookingController);

export default router;
