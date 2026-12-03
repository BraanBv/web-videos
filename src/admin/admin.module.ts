/** Herramientas del administrador: resumen de pendientes (para el aviso del menú) y respaldo de la base de datos. */
import { Request, Response, Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.middleware';
import { getDB } from '../database/database';
import videosService from '../videos/videos.service';
import reportsRepository from '../reports/reports.repository';

const summary = () => ({
  pendingVideos: videosService.countPending(),
  // Igual que la lista de reportes: solo cuenta videos que aún existen.
  reportedVideos: [...new Set(reportsRepository.findPending().map((r) => r.videoId))].filter(videosService.exists).length,
});

const summaryController = (req: Request, res: Response) => {
  res.json({ data: summary() });
};

/** Descarga el database.json completo (incluye contraseñas cifradas con bcrypt). Los archivos de video no se incluyen. */
const backupController = (req: Request, res: Response) => {
  const date = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="toma-uno-respaldo-${date}.json"`);
  res.setHeader('Cache-Control', 'no-store');
  res.send(JSON.stringify(getDB(), null, 2));
};

// Se monta en /api/admin
const router: Router = Router();
router.get('/summary', requireAuth, requireRole('admin'), summaryController);
router.get('/backup', requireAuth, requireRole('admin'), backupController);

export default router;
