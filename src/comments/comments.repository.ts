import { getDB, saveDB } from '../database/database';
import { Comment } from './comments.entity';

const findAll = (): Comment[] => getDB().comments.filter((c) => !c.deletedAt);

const findById = (id: string): Comment | undefined => findAll().find((c) => c.id === id);

const save = (comment: Comment): Comment => {
  const db = getDB();
  db.comments.push(comment);
  saveDB(db);
  return comment;
};

/** `touch = false` no cambia updatedAt (p. ej. al fijar, que no es una edición del texto). */
const update = (id: string, changes: Partial<Comment>, touch = true): Comment | undefined => {
  const db = getDB();
  const comment = db.comments.find((c) => c.id === id && !c.deletedAt);
  if (!comment) return undefined;
  Object.assign(comment, changes, touch ? { updatedAt: new Date().toISOString() } : {});
  saveDB(db);
  return comment;
};

/** Borrado lógico de todos los comentarios que cumplan la condición; devuelve sus ids. */
const softDeleteWhere = (predicate: (c: Comment) => boolean): string[] => {
  const db = getDB();
  const now = new Date().toISOString();
  const ids: string[] = [];
  for (const c of db.comments) {
    if (!c.deletedAt && predicate(c)) {
      c.deletedAt = now;
      ids.push(c.id);
    }
  }
  if (ids.length) saveDB(db);
  return ids;
};

export default { findAll, findById, save, update, softDeleteWhere };
