import { Request, Response } from 'express';
import { authUser, param } from '../utils/http-error';
import usersService from './users.service';

export const getUsersController = (req: Request, res: Response) => {
  res.json({ data: usersService.list() });
};

export const getUserController = (req: Request, res: Response) => {
  res.json({ data: usersService.getById(param(req, 'id')) });
};

export const updateUserController = (req: Request, res: Response) => {
  const { name, role } = req.body ?? {};
  res.json({ data: usersService.update(authUser(req), param(req, 'id'), { name, role }) });
};

export const suspendUserController = (req: Request, res: Response) => {
  res.json({ data: usersService.toggleSuspend(authUser(req), param(req, 'id')) });
};

export const deleteUserController = (req: Request, res: Response) => {
  usersService.remove(authUser(req), param(req, 'id'));
  res.status(204).end();
};
