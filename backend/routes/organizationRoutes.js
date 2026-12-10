import express from 'express';
import {
  registerOrganization,
  loginOrganization,
} from '../controllers/organizationController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Organization registration
router.post('/register', registerOrganization);

// Organization login
router.post('/login', loginOrganization);

// Protected organization profile route
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authenticated successfully.',
    organization: {
      id: req.organization._id,
      organizationName: req.organization.organizationName,
      email: req.organization.email,
    },
  });
});

export default router;