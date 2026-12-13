
import { Router } from 'express';
//import { createEventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeAdmin } from '../middleware/admin.middleware';
import {
  addSeatsController,
  createEventController,
  deleteEventController,
  listEventsController,
  updateEventController,
} from '../controllers/event.controller';
const router = Router();
router.get('/', listEventsController);
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  createEventController
);
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  updateEventController
);
router.delete('/:id', authenticate, authorizeAdmin, deleteEventController);
router.patch(
  '/:id/seats',
  authenticate,
  authorizeAdmin,
  addSeatsController
);
export default router;
