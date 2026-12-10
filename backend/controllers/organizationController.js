
import Organization from '../models/Organization.js';
import jwt from 'jsonwebtoken';
// @desc    Register a new organization
// @route   POST /api/organizations/register
// @access  Public

// @desc    Login an organization
// @route   POST /api/organizations/login
// @access  Public

export const loginOrganization = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // Find organization and explicitly include password
    const organization = await Organization.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    // Check email and password
    if (!organization || !(await organization.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    // Send successful response
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
        phone: organization.phone,
        logo: organization.logo,
        description: organization.description,
      },
    });
  } catch (error) {
    console.error('Organization login error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};

export const registerOrganization = async (req, res) => {
  try {
    const {
      organizationName,
      email,
      phone,
      password,
      logo,
      description,
    } = req.body;

    // Check required fields
    if (!organizationName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Organization name, email, phone and password are required.',
      });
    }

    // Check if email already exists
    const existingOrganization = await Organization.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingOrganization) {
      return res.status(409).json({
        success: false,
        message: 'An organization with this email already exists.',
      });
    }

    // Create organization
    const organization = await Organization.create({
      organizationName,
      email,
      phone,
      password,
      logo,
      description,
    });

    // Return safe organization details
    return res.status(201).json({
      success: true,
      message: 'Organization registered successfully.',
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
        phone: organization.phone,
        logo: organization.logo,
        description: organization.description,
        createdAt: organization.createdAt,
      },
    });
  } catch (error) {
    console.error('Organization registration error:', error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An organization with this email already exists.',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};
