
import express from 'express';

import {
  getPublicEvents,
  getPublicEvent,
  registerParticipant,
  getEventParticipants,
  verifyAndCheckInParticipant,
} from '../controllers/participantController.js';

import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/public', getPublicEvents);
router.get('/public/:slug', getPublicEvent);
router.post('/public/:slug/register', registerParticipant);

// Protected organizer routes
router.get('/event/:eventId', protect, getEventParticipants);

// QR ticket verification and check-in
router.post('/verify-ticket', protect, verifyAndCheckInParticipant);

export default router;
