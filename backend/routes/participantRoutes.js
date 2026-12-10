
import express from 'express';
import {
  getPublicEvent,
  registerParticipant,
  getEventParticipants,
} from '../controllers/participantController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/public/:slug', getPublicEvent);
router.post('/public/:slug/register', registerParticipant);

// Protected organizer route
router.get('/event/:eventId', protect, getEventParticipants);

export default router;
