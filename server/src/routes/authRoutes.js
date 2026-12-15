import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import {
  register,
  login,
  basicLogin,
  logout,
  getMe,
} from '../controllers/authController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Limit repeated JSON login attempts.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
});

// Independently limit HTTP Basic login attempts.
const basicLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many Basic authentication attempts. Please try again later.',
  },
});

// Limit repeated registration attempts.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many registration attempts. Please try again later.',
  },
});

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/basic-login', basicLoginLimiter, basicLogin);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
