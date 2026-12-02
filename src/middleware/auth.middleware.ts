import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { HttpError } from '../utils/http-error';
import usersRepository from '../users/users.repository';
import { PublicUser, Role, toPublicUser } from '../users/users.entity';

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

const resolveUser = (req: Request): PublicUser | null => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;

  let payload: jwt.JwtPayload | string;
  try {
    payload = jwt.verify(header.slice(7), config.jwtSecret);
  } catch {
    throw new HttpError(401, 'Sesión inválida o expirada, inicia sesión de nuevo');
  }
  const id = typeof payload === 'object' ? payload.sub : undefined;
  const user = id ? usersRepository.findById(id) : undefined;
  if (!user) throw new HttpError(401, 'Sesión inválida, inicia sesión de nuevo');
  if (user.suspended) throw new HttpError(403, 'Tu cuenta está suspendida');
  return toPublicUser(user);
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const user = resolveUser(req);
  if (!user) throw new HttpError(401, 'Debes iniciar sesión');
  req.user = user;
  next();
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = resolveUser(req);
    if (user) req.user = user;
  } catch {
    // Token inválido en ruta pública: se trata como visitante.
  }
  next();
};

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) throw new HttpError(401, 'Debes iniciar sesión');
    if (!roles.includes(req.user.role)) throw new HttpError(403, 'No tienes permiso para esta acción');
    next();
  };

export const signToken = (userId: string): string =>
  jwt.sign({}, config.jwtSecret, { subject: userId, expiresIn: '7d' });
