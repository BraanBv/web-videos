import { Request, Response } from 'express';
import { authUser, param } from '../utils/http-error';
import videosService, { VideoDto, VideoFiles } from './videos.service';

const getFiles = (req: Request): VideoFiles => {
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[] | undefined>;
  return { video: files.video?.[0], thumbnail: files.thumbnail?.[0] };
};

const getDto = (req: Request): VideoDto => {
  const { title, description, semester, specialty, teamSize, teamMembers } = req.body ?? {};
  return { title, description, semester, specialty, teamSize, teamMembers };
};

const queryString = (value: unknown): string | undefined =>
  typeof value === 'string' && value ? value : undefined;

export const createVideoController = (req: Request, res: Response) => {
  const video = videosService.create(authUser(req), getDto(req), getFiles(req));
  res.status(201).json({ timestamp: Date.now(), data: video });
};

export const getVideosController = (req: Request, res: Response) => {
  const mine = req.query.mine === '1' || req.query.mine === 'true';
  const semester = queryString(req.query.semester);
  res.json({
    data: videosService.list(req.user, {
      mine,
      semester: semester ? Number(semester) : undefined,
      specialty: queryString(req.query.specialty),
    }),
  });
};

export const getGroupsController = (req: Request, res: Response) => {
  res.json({ data: videosService.groups(req.user) });
};

export const getVideoController = (req: Request, res: Response) => {
  res.json({ data: videosService.getById(req.user, param(req, 'id')) });
};

export const updateVideoController = (req: Request, res: Response) => {
  res.json({ data: videosService.update(authUser(req), param(req, 'id'), getDto(req), getFiles(req)) });
};

export const getPendingController = (req: Request, res: Response) => {
  res.json({ data: videosService.listPending(authUser(req)) });
};

export const moderateVideoController = (req: Request, res: Response) => {
  res.json({ data: videosService.moderate(authUser(req), param(req, 'id'), req.body?.action, req.body?.reason) });
};

export const addViewController = (req: Request, res: Response) => {
  res.json({ data: videosService.addView(req.user, param(req, 'id'), req.ip ?? 'desconocida') });
};

export const deleteVideoController = (req: Request, res: Response) => {
  videosService.remove(authUser(req), param(req, 'id'));
  res.status(204).end();
};
