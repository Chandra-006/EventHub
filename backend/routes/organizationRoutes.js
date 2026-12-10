
import express from 'express';

import {
  registerOrganization,
  loginOrganization,
  getOrganizationProfile,
  updateOrganizationProfile,
  changeOrganizationPassword,
} from '../controllers/organizationController.js';

import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerOrganization);
router.post('/login', loginOrganization);

// Protected routes
router.get('/profile', protect, getOrganizationProfile);
router.put('/profile', protect, updateOrganizationProfile);
router.patch('/change-password', protect, changeOrganizationPassword);

export default router;
