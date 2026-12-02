import { getDB, saveDB } from '../database/database';
import { User } from './users.entity';

const findAll = (): User[] => getDB().users;

const findById = (id: string): User | undefined => getDB().users.find((u) => u.id === id);

const findByEmail = (email: string): User | undefined =>
  getDB().users.find((u) => u.email === email.toLowerCase());

const save = (user: User): User => {
  const db = getDB();
  db.users.push(user);
  saveDB(db);
  return user;
};

const update = (id: string, changes: Partial<User>): User | undefined => {
  const db = getDB();
  const user = db.users.find((u) => u.id === id);
  if (!user) return undefined;
  Object.assign(user, changes);
  saveDB(db);
  return user;
};

const remove = (id: string): void => {
  const db = getDB();
  db.users = db.users.filter((u) => u.id !== id);
  saveDB(db);
};

export default { findAll, findById, findByEmail, save, update, remove };
