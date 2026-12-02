import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import {
  getCommentLikesController,
  getVideoLikesController,
  toggleCommentLikeController,
  toggleVideoLikeController,
} from './likes.controller';

// Se monta en /api
const router: Router = Router();

router.get('/videos/:id/likes', optionalAuth, getVideoLikesController);
router.post('/videos/:id/like', requireAuth, toggleVideoLikeController);
router.get('/comments/:id/likes', optionalAuth, getCommentLikesController);
router.post('/comments/:id/like', requireAuth, toggleCommentLikeController);

export default router;
