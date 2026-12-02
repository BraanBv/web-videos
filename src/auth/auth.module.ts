import { Request, Response, Router } from 'express';
import bcrypt from 'bcrypt';
import { requireAuth, signToken } from '../middleware/auth.middleware';
import { authUser, HttpError, str } from '../utils/http-error';
import usersRepository from '../users/users.repository';
import usersService from '../users/users.service';
import { toPublicUser } from '../users/users.entity';

// ---- Service ----
const register = async (body: any) => {
  const user = await usersService.create({ name: body?.name, email: body?.email, password: body?.password });
  return { token: signToken(user.id), user };
};

const login = async (body: any) => {
  const email = str(body?.email).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';
  const user = usersRepository.findByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new HttpError(401, 'Correo o contraseña incorrectos');
  if (user.suspended) throw new HttpError(403, 'Tu cuenta está suspendida');
  return { token: signToken(user.id), user: toPublicUser(user) };
};

// ---- Controllers ----
const registerController = async (req: Request, res: Response) => {
  res.status(201).json({ data: await register(req.body) });
};

const loginController = async (req: Request, res: Response) => {
  res.json({ data: await login(req.body) });
};

// Los JWT no tienen estado: cerrar sesión consiste en que el cliente descarte el token.
const logoutController = (req: Request, res: Response) => {
  res.json({ data: { ok: true } });
};

const meController = (req: Request, res: Response) => {
  res.json({ data: authUser(req) });
};

// ---- Router ----
const router: Router = Router();
router.post('/register', registerController);
router.post('/login', loginController);
router.post('/logout', logoutController);
router.get('/me', requireAuth, meController);

export default router;
