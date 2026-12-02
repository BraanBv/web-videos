import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { HttpError } from '../utils/http-error';

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
};

export const errorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'El archivo es demasiado grande (máximo 500 MB)' : `Error al subir archivo: ${err.message}`;
    return res.status(400).json({ error: message });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'JSON inválido' });
  }
  const status = (err as { status?: unknown })?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    return res.status(status).json({ error: status === 404 ? 'No encontrado' : 'Solicitud inválida' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
