/**
 * Enlace para compartir: /v/:id. WhatsApp y otras apps no leen las rutas con "#",
 * así que esta página trae las etiquetas Open Graph (título, miniatura) y luego
 * manda al navegador al corto dentro de la app.
 */
import { Request, Response, Router } from 'express';
import videosService from './videos.service';
import usersRepository from '../users/users.repository';
import { SPECIALTIES } from './groups';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const page = (opts: { title: string; description: string; url: string; target: string; image?: string }) => {
  const t = escapeHtml(opts.title);
  const d = escapeHtml(opts.description);
  const target = escapeHtml(opts.target);
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${t}</title>
<meta name="description" content="${d}">
<meta property="og:site_name" content="Toma Uno">
<meta property="og:type" content="video.other">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${escapeHtml(opts.url)}">
${opts.image ? `<meta property="og:image" content="${escapeHtml(opts.image)}">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem">
<p><a href="${target}">Ver ${t} en Toma Uno</a></p>
</body>
</html>`;
};

const router: Router = Router();

router.get('/v/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const origin = `${req.protocol}://${req.get('host')}`;
  const video = videosService.findPublic(id);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!video) {
    res.status(404).send(page({
      title: 'Toma Uno',
      description: 'Los cortometrajes de la prepa, por semestre y especialidad.',
      url: `${origin}/`,
      target: '/#/cortos',
    }));
    return;
  }
  const specialty = SPECIALTIES.find((s) => s.key === video.specialty)?.label;
  const group = video.semester && specialty ? `${video.semester}° ${specialty}` : null;
  const team = `Equipo de ${video.teamSize} ${video.teamSize === 1 ? 'integrante' : 'integrantes'}`;
  const author = usersRepository.findById(video.userId)?.name;
  res.send(page({
    title: `${video.title} · Toma Uno`,
    description: [group, team, author ? `Publicado por ${author}` : null].filter(Boolean).join(' · '),
    url: `${origin}/v/${video.id}`,
    target: `/#/video/${video.id}`,
    image: `${origin}/uploads/${video.thumbnailFilename}`,
  }));
});

export default router;
