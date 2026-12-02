import { Request, Response } from 'express';
import { authUser, param } from '../utils/http-error';
import videosService, { VideoDto, VideoFiles } from './videos.service';

const getFiles = (req: Request): VideoFiles => {
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[] | undefined>;
  return { video: files.video?.[0], thumbnail: files.thumbnail?.[0] };
};

const getDto = (req: Request): VideoDto => {
  const { title, description, teamSize, teamMembers } = req.body ?? {};
  return { title, description, teamSize, teamMembers };
};

export const createVideoController = (req: Request, res: Response) => {
  const video = videosService.create(authUser(req), getDto(req), getFiles(req));
  res.status(201).json({ timestamp: Date.now(), data: video });
};

export const getVideosController = (req: Request, res: Response) => {
  const mine = req.query.mine === '1' || req.query.mine === 'true';
  res.json({ data: videosService.list(req.user, { mine }) });
};

export const getVideoController = (req: Request, res: Response) => {
  res.json({ data: videosService.getById(req.user, param(req, 'id')) });
};

export const updateVideoController = (req: Request, res: Response) => {
  res.json({ data: videosService.update(authUser(req), param(req, 'id'), getDto(req), getFiles(req)) });
};

export const deleteVideoController = (req: Request, res: Response) => {
  videosService.remove(authUser(req), param(req, 'id'));
  res.status(204).end();
};
