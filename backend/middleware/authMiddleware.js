
import jwt from 'jsonwebtoken';
import Organization from '../models/Organization.js';

const protect = async (req, res, next) => {
  try {
    // Read token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Token missing.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the organization associated with the token
    const organization = await Organization.findById(decoded.id);

    if (!organization) {
      return res.status(401).json({
        success: false,
        message: 'Organization not found. Please log in again.',
      });
    }

    // Controllers scope protected data to this verified identity, never a client-supplied org ID.
    req.organization = organization;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid or expired token.',
    });
  }
};

export default protect;
