import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

const unauthorized = (res, message = 'Authentication required.') => {
  return res.status(401).json({
    success: false,
    message,
  });
};

export const protect = async (req, res, next) => {
  try {
    // Prefer the HTTP-only cookie; support Bearer tokens for Postman.
    const authorization = req.headers.authorization;

    const bearerToken =
      authorization?.startsWith('Bearer ')
        ? authorization.slice(7).trim()
        : null;

    const token = req.cookies?.token || bearerToken;

    if (!token) {
      return unauthorized(res);
    }

    // Verify token signature and expiration.
    const decoded = verifyToken(token);

    if (!decoded.sub) {
      return unauthorized(res, 'Invalid authentication token.');
    }

    // Always retrieve the latest user information from MongoDB.
    const user = await User.findById(decoded.sub);

    if (!user) {
      return unauthorized(res, 'User account not found.');
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not active.',
      });
    }

    req.user = user;

    next();
  } catch {
    return unauthorized(res, 'Invalid or expired authentication token.');
  }
};

// Restrict access to specified user roles.
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorized(res);
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this resource.',
      });
    }

    next();
  };
};
