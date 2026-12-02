/**
 * Detección de contenido inapropiado: los usuarios reportan videos. Al llegar a
 * REPORT_THRESHOLD reportes pendientes, el video se oculta automáticamente hasta que
 * un administrador lo revise (restaurar o eliminar).
 */
import { Request, Response, Router } from 'express';
import { v4 } from 'uuid';
import { config } from '../config';
import { requireAuth, requireRole } from '../middleware/auth.middleware';
import { authUser, HttpError, param, str } from '../utils/http-error';
import { censor } from '../utils/badwords';
import { PublicUser } from '../users/users.entity';
import usersRepository from '../users/users.repository';
import videosService, { toVideoResponse } from '../videos/videos.service';
import videosRepository from '../videos/videos.repository';
import reportsRepository from './reports.repository';

// ---- Service ----
const report = (user: PublicUser, videoId: string, reasonValue: unknown) => {
  const video = videosService.findVisible(user, videoId);
  if (video.userId === user.id) throw new HttpError(400, 'No puedes reportar tu propio video');
  const reason = str(reasonValue);
  if (reason.length < 3 || reason.length > 300) throw new HttpError(400, 'Explica el motivo (3 a 300 caracteres)');

  const pending = reportsRepository.findPending().filter((r) => r.videoId === videoId);
  if (pending.some((r) => r.userId === user.id)) throw new HttpError(409, 'Ya reportaste este video');

  reportsRepository.save({
    id: v4(),
    videoId,
    userId: user.id,
    reason: censor(reason),
    status: 'pending',
    createdAt: new Date().toISOString(),
    resolvedAt: null,
  });

  const hidden = pending.length + 1 >= config.reportThreshold;
  if (hidden) videosService.setHidden(videoId, true);
  return { reported: true, hidden };
};

const listPending = (admin: PublicUser) => {
  const pending = reportsRepository.findPending();
  const videoIds = [...new Set(pending.map((r) => r.videoId))];
  return videoIds.flatMap((videoId) => {
    const video = videosRepository.findById(videoId);
    if (!video) return [];
    return [
      {
        video: toVideoResponse(video, admin),
        reports: pending
          .filter((r) => r.videoId === videoId)
          .map((r) => ({
            id: r.id,
            reason: r.reason,
            createdAt: r.createdAt,
            user: { id: r.userId, name: usersRepository.findById(r.userId)?.name ?? 'Usuario eliminado' },
          })),
      },
    ];
  });
};

const resolve = (videoId: string, action: unknown) => {
  if (!videosRepository.findById(videoId)) throw new HttpError(404, 'Video no encontrado');
  if (action === 'restore') videosService.setHidden(videoId, false);
  else if (action === 'delete') videosService.removeById(videoId);
  else throw new HttpError(400, 'La acción debe ser "restore" o "delete"');
  reportsRepository.resolveByVideo(videoId);
  return { videoId, action };
};

// ---- Controllers ----
const reportController = (req: Request, res: Response) => {
  res.status(201).json({ data: report(authUser(req), param(req, 'id'), req.body?.reason) });
};

const listController = (req: Request, res: Response) => {
  res.json({ data: listPending(authUser(req)) });
};

const resolveController = (req: Request, res: Response) => {
  res.json({ data: resolve(param(req, 'videoId'), req.body?.action) });
};

// ---- Router (se monta en /api) ----
const router: Router = Router();
router.post('/videos/:id/report', requireAuth, reportController);
router.get('/reports', requireAuth, requireRole('admin'), listController);
router.post('/reports/videos/:videoId/resolve', requireAuth, requireRole('admin'), resolveController);

export default router;
