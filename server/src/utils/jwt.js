import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Generate a signed JWT for an authenticated user.
export const generateToken = (userId) => {
  return jwt.sign(
    {},
    env.JWT_SECRET,
    {
      subject: String(userId),
      expiresIn: env.JWT_EXPIRES_IN,
      algorithm: 'HS256',
    }
  );
};

// Verify a JWT and return its decoded payload.
export const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ['HS256'],
  });
};
