import { Router } from 'express';
import { videoUpload } from '../middleware/multer.middleware';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.middleware';
import {
  createVideoController,
  deleteVideoController,
  getGroupsController,
  getVideoController,
  getVideosController,
  updateVideoController,
} from './video.controller';

const router: Router = Router();

// La autenticación va ANTES de multer para no guardar archivos de usuarios sin permiso.
router.post('/', requireAuth, requireRole('creator', 'admin'), videoUpload, createVideoController);
router.get('/', optionalAuth, getVideosController);
router.get('/groups', optionalAuth, getGroupsController);
router.get('/:id', optionalAuth, getVideoController);
router.patch('/:id', requireAuth, videoUpload, updateVideoController);
router.delete('/:id', requireAuth, deleteVideoController);

export default router;
