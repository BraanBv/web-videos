import bcrypt from 'bcrypt';
import { v4 } from 'uuid';
import { config } from '../config';
import { HttpError, str } from '../utils/http-error';
import { censor } from '../utils/badwords';
import usersRepository from './users.repository';
import videosService from '../videos/videos.service';
import commentsService from '../comments/comments.service';
import { PublicUser, Role, ROLES, toPublicUser, User } from './users.entity';

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface UpdateUserDto {
  name?: unknown;
  role?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateName = (value: unknown): string => {
  const name = str(value);
  if (name.length < 2 || name.length > 60) throw new HttpError(400, 'El nombre debe tener entre 2 y 60 caracteres');
  return censor(name);
};

const create = async (dto: CreateUserDto): Promise<PublicUser> => {
  const name = validateName(dto.name);
  const email = str(dto.email).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Correo electrónico inválido');
  if (typeof dto.password !== 'string' || dto.password.length < 8)
    throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres');
  if (usersRepository.findByEmail(email)) throw new HttpError(409, 'Ya existe una cuenta con ese correo');

  const user: User = {
    id: v4(),
    name,
    email,
    passwordHash: await bcrypt.hash(dto.password, 10),
    role: dto.role ?? 'user',
    suspended: false,
    createdAt: new Date().toISOString(),
  };
  return toPublicUser(usersRepository.save(user));
};

const list = (): PublicUser[] => usersRepository.findAll().map(toPublicUser);

const getById = (id: string): PublicUser => {
  const user = usersRepository.findById(id);
  if (!user) throw new HttpError(404, 'Usuario no encontrado');
  return toPublicUser(user);
};

const update = (actor: PublicUser, id: string, dto: UpdateUserDto): PublicUser => {
  const isAdmin = actor.role === 'admin';
  if (!isAdmin && actor.id !== id) throw new HttpError(403, 'No puedes editar a otro usuario');
  getById(id);

  const changes: Partial<User> = {};
  if (dto.name !== undefined) changes.name = validateName(dto.name);
  if (dto.role !== undefined) {
    if (!isAdmin) throw new HttpError(403, 'Solo un administrador puede cambiar roles');
    if (!ROLES.includes(dto.role as Role)) throw new HttpError(400, 'Rol inválido');
    if (actor.id === id && dto.role !== 'admin') throw new HttpError(400, 'No puedes quitarte el rol de administrador');
    changes.role = dto.role as Role;
  }
  return toPublicUser(usersRepository.update(id, changes)!);
};

const toggleSuspend = (actor: PublicUser, id: string): PublicUser => {
  if (actor.id === id) throw new HttpError(400, 'No puedes suspender tu propia cuenta');
  const user = usersRepository.findById(id);
  if (!user) throw new HttpError(404, 'Usuario no encontrado');
  return toPublicUser(usersRepository.update(id, { suspended: !user.suspended })!);
};

const remove = (actor: PublicUser, id: string): void => {
  if (actor.id === id) throw new HttpError(400, 'No puedes eliminar tu propia cuenta');
  getById(id);
  videosService.removeAllByUser(id);
  commentsService.removeAllByUser(id);
  usersRepository.remove(id);
};

/** Crea o asegura la cuenta de administrador definida en las variables de entorno. */
const seedAdmin = async (): Promise<void> => {
  if (!config.adminEmail || !config.adminPassword) {
    console.log('ADMIN_EMAIL/ADMIN_PASSWORD no definidos: no se creó cuenta de administrador.');
    return;
  }
  const existing = usersRepository.findByEmail(config.adminEmail);
  if (existing) {
    if (existing.role !== 'admin' || existing.suspended) {
      usersRepository.update(existing.id, { role: 'admin', suspended: false });
    }
    return;
  }
  await create({ name: config.adminName, email: config.adminEmail, password: config.adminPassword, role: 'admin' });
  console.log(`Cuenta de administrador creada: ${config.adminEmail}`);
};

export default { create, list, getById, update, toggleSuspend, remove, seedAdmin };
