import { Request, Response } from 'express';
import { authUser, param } from '../utils/http-error';
import commentsService from './comments.service';

export const createVideoCommentController = (req: Request, res: Response) => {
  res.status(201).json({ data: commentsService.createOnVideo(authUser(req), param(req, 'id'), req.body?.text) });
};

export const createReplyController = (req: Request, res: Response) => {
  res.status(201).json({ data: commentsService.createReply(authUser(req), param(req, 'id'), req.body?.text) });
};

export const getVideoCommentsController = (req: Request, res: Response) => {
  res.json({ data: commentsService.listByVideo(req.user, param(req, 'id')) });
};

export const getRepliesController = (req: Request, res: Response) => {
  res.json({ data: commentsService.getReplies(req.user, param(req, 'id')) });
};

export const updateCommentController = (req: Request, res: Response) => {
  res.json({ data: commentsService.update(authUser(req), param(req, 'id'), req.body?.text) });
};

export const deleteCommentController = (req: Request, res: Response) => {
  commentsService.remove(authUser(req), param(req, 'id'));
  res.status(204).end();
};

export const pinCommentController = (req: Request, res: Response) => {
  res.json({ data: commentsService.togglePin(authUser(req), param(req, 'id')) });
};
