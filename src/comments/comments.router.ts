import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import {
  createReplyController,
  createVideoCommentController,
  deleteCommentController,
  getRepliesController,
  getVideoCommentsController,
  pinCommentController,
  updateCommentController,
} from './comments.controller';

// Se monta en /api
const router: Router = Router();

router.get('/videos/:id/comments', optionalAuth, getVideoCommentsController);
router.post('/videos/:id/comments', requireAuth, createVideoCommentController);
router.get('/comments/:id/replies', optionalAuth, getRepliesController);
router.post('/comments/:id/replies', requireAuth, createReplyController);
router.patch('/comments/:id', requireAuth, updateCommentController);
router.post('/comments/:id/pin', requireAuth, pinCommentController);
router.delete('/comments/:id', requireAuth, deleteCommentController);

export default router;
