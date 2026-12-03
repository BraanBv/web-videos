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
  getPendingController,
  moderateVideoController,
  addViewController,
} from './video.controller';

const router: Router = Router();

// La autenticación va ANTES de multer para no guardar archivos de usuarios sin permiso.
router.post('/', requireAuth, requireRole('creator', 'admin'), videoUpload, createVideoController);
router.get('/', optionalAuth, getVideosController);
router.get('/groups', optionalAuth, getGroupsController);
router.get('/pending', requireAuth, requireRole('admin'), getPendingController);
router.get('/:id', optionalAuth, getVideoController);
router.post('/:id/moderate', requireAuth, requireRole('admin'), moderateVideoController);
router.post('/:id/view', optionalAuth, addViewController);
router.patch('/:id', requireAuth, videoUpload, updateVideoController);
router.delete('/:id', requireAuth, deleteVideoController);

export default router;
