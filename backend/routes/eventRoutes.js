
import express from 'express';
import protect from '../middleware/authMiddleware.js';

import {
  createEvent,
  getMyEvents,
  getMyEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
} from '../controllers/eventController.js';

const router = express.Router();

// All event routes require authentication
router.use(protect);

router.post('/', createEvent);
router.get('/', getMyEvents);
router.get('/:id', getMyEvent);
router.put('/:id', updateEvent);
router.patch('/:id/status', updateEventStatus);
router.delete('/:id', deleteEvent);

export default router;
