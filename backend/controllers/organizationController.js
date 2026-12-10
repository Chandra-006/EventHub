
import Organization from '../models/Organization.js';
import jwt from 'jsonwebtoken';

// @desc Register a new organization
// @route POST /api/organizations/register
// @access Public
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

    if (!organizationName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Organization name, email, phone and password are required.',
      });
    }

    const existingOrganization = await Organization.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingOrganization) {
      return res.status(409).json({
        success: false,
        message: 'An organization with this email already exists.',
      });
    }

    const organization = await Organization.create({
      organizationName,
      email,
      phone,
      password,
      logo,
      description,
    });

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

// @desc Login an organization
// @route POST /api/organizations/login
// @access Public
export const loginOrganization = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const organization = await Organization.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!organization || !(await organization.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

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

// @desc Get organization profile
// @route GET /api/organizations/profile
// @access Private
export const getOrganizationProfile = async (req, res) => {
  try {
    const organization = await Organization.findById(
      req.organization._id
    ).select('-password');

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found.',
      });
    }

    return res.status(200).json({
      success: true,
      organization,
    });
  } catch (error) {
    console.error('Get organization profile error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};

// @desc Update organization profile
// @route PUT /api/organizations/profile
// @access Private
export const updateOrganizationProfile = async (req, res) => {
  try {
    const {
      organizationName,
      email,
      phone,
      description,
      logo,
    } = req.body;

    const organization = await Organization.findById(
      req.organization._id
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found.',
      });
    }

    if (organizationName !== undefined) {
      if (!organizationName.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Organization name cannot be empty.',
        });
      }

      organization.organizationName = organizationName.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        return res.status(400).json({
          success: false,
          message: 'Email cannot be empty.',
        });
      }

      const existingOrganization = await Organization.findOne({
        email: normalizedEmail,
        _id: { $ne: organization._id },
      });

      if (existingOrganization) {
        return res.status(409).json({
          success: false,
          message: 'This email is already used by another organization.',
        });
      }

      organization.email = normalizedEmail;
    }

    if (phone !== undefined) {
      if (!phone.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Phone number cannot be empty.',
        });
      }

      organization.phone = phone.trim();
    }

    if (description !== undefined) {
      organization.description = description;
    }

    if (logo !== undefined) {
      organization.logo = logo;
    }

    await organization.save();

    return res.status(200).json({
      success: true,
      message: 'Organization profile updated successfully.',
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
    console.error('Update organization profile error:', error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered.',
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

// @desc Change organization password
// @route PATCH /api/organizations/change-password
// @access Private
export const changeOrganizationPassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All password fields are required.',
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must contain at least 8 characters.',
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password.',
      });
    }

    const organization = await Organization.findById(
      req.organization._id
    ).select('+password');

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found.',
      });
    }

    const isPasswordCorrect = await organization.comparePassword(
      currentPassword
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    organization.password = newPassword;
    await organization.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again.',
    });
  } catch (error) {
    console.error('Change password error:', error.message);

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
