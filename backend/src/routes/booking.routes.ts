
import { Router } from 'express';
import { createBookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, createBookingController);

export default router;
