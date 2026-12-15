import { Router } from 'express';

import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/userController.js';

import {
  validateCreateUser,
  validateUpdateUser,
} from '../middleware/userValidation.js';

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js';

const router = Router();

// All user-management endpoints require administrator access.
router.use(protect, authorize('admin'));

router.route('/')
  .post(validateCreateUser, createUser)
  .get(getUsers);

router.route('/:id')
  .get(getUserById)
  .put(validateUpdateUser, updateUser)
  .delete(deleteUser);

export default router;
