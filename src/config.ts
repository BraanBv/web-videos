import path from 'path';

const env = process.env;

export const config = {
  port: Number(env.PORT) || 3000,
  jwtSecret: env.JWT_SECRET || 'dev-secret-cambiar-en-produccion',
  jwtExpiresIn: '7d',
  dataDir: path.resolve(env.DATA_DIR || path.join(process.cwd(), 'data')),
  adminEmail: env.ADMIN_EMAIL?.trim().toLowerCase() || '',
  adminPassword: env.ADMIN_PASSWORD || '',
  adminName: env.ADMIN_NAME || 'Administrador',
  reportThreshold: Number(env.REPORT_THRESHOLD) || 3,
  maxVideoSize: 500 * 1024 * 1024,
  maxThumbnailSize: 5 * 1024 * 1024,
  maxTeamSize: 20,
};

if (!env.JWT_SECRET && env.NODE_ENV === 'production') {
  console.warn('ADVERTENCIA: JWT_SECRET no está definido en producción.');
}
