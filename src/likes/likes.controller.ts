import { Request, Response } from 'express';
import { authUser, param } from '../utils/http-error';
import likesService from './likes.service';

export const toggleVideoLikeController = (req: Request, res: Response) => {
  res.json({ data: likesService.toggle(authUser(req), 'video', param(req, 'id')) });
};

export const toggleCommentLikeController = (req: Request, res: Response) => {
  res.json({ data: likesService.toggle(authUser(req), 'comment', param(req, 'id')) });
};

export const getVideoLikesController = (req: Request, res: Response) => {
  res.json({ data: likesService.status(req.user, 'video', param(req, 'id')) });
};

export const getCommentLikesController = (req: Request, res: Response) => {
  res.json({ data: likesService.status(req.user, 'comment', param(req, 'id')) });
};
