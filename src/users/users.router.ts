import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.middleware';
import {
  deleteUserController,
  getUserController,
  getUsersController,
  suspendUserController,
  updateUserController,
} from './users.controller';

const router: Router = Router();

router.get('/', requireAuth, requireRole('admin'), getUsersController);
router.get('/:id', requireAuth, requireRole('admin'), getUserController);
router.patch('/:id', requireAuth, updateUserController);
router.patch('/:id/suspend', requireAuth, requireRole('admin'), suspendUserController);
router.delete('/:id', requireAuth, requireRole('admin'), deleteUserController);

export default router;
