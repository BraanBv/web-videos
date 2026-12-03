import 'dotenv/config';
import express, { Application } from 'express';
import path from 'path';
import { config } from './config';
import { uploadDir } from './middleware/multer.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import AuthModule from './auth/auth.module';
import UsersModule from './users/users.router';
import VideosModule from './videos/video.routers';
import CommentsModule from './comments/comments.router';
import LikesModule from './likes/likes.router';
import ReportsModule from './reports/reports.module';
import AdminModule from './admin/admin.module';
import ShareRoute from './videos/share.route';
import usersService from './users/users.service';

const app: Application = express();

app.disable('x-powered-by');
// Railway está detrás de un proxy: así req.ip y req.protocol son los del visitante.
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// Archivos subidos (videos y miniaturas). express.static soporta Range para poder adelantar el video.
app.use('/uploads', express.static(uploadDir, { maxAge: '7d', fallthrough: false }));

app.use('/api/auth', AuthModule);
app.use('/api/users', UsersModule);
app.use('/api/videos', VideosModule);
app.use('/api', CommentsModule);
app.use('/api', LikesModule);
app.use('/api', ReportsModule);
app.use('/api/admin', AdminModule);
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});
app.use('/api', notFoundHandler);

app.use(ShareRoute);
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use(errorHandler);

usersService
  .seedAdmin()
  .catch((e) => console.error('No se pudo crear el admin:', e))
  .finally(() => {
    app.listen(config.port, () => {
      console.log(`Servidor en http://localhost:${config.port}`);
      console.log(`Datos en: ${config.dataDir}`);
    });
  });
