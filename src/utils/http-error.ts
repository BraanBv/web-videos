import { Request } from 'express';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Obtiene un parámetro de ruta como string. */
export const param = (req: Request, name: string): string => {
  const value = req.params[name];
  if (typeof value !== 'string' || !value) throw new HttpError(400, `Parámetro "${name}" inválido`);
  return value;
};

/** Obtiene el usuario autenticado (para rutas protegidas con requireAuth). */
export const authUser = (req: Request) => {
  if (!req.user) throw new HttpError(401, 'Debes iniciar sesión');
  return req.user;
};

export const str = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
