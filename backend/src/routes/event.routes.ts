
import { Router } from 'express';
//import { createEventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeAdmin } from '../middleware/admin.middleware';
import {
  createEventController,
  listEventsController,
} from '../controllers/event.controller';
const router = Router();
router.get('/', listEventsController);
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  createEventController
);

export default router;
