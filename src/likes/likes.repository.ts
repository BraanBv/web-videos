import { getDB, saveDB } from '../database/database';
import { Like, LikeTarget } from './likes.entity';

const findByTarget = (targetType: LikeTarget, targetId: string): Like[] =>
  getDB().likes.filter((l) => l.targetType === targetType && l.targetId === targetId);

const find = (userId: string, targetType: LikeTarget, targetId: string): Like | undefined =>
  findByTarget(targetType, targetId).find((l) => l.userId === userId);

const save = (like: Like): Like => {
  const db = getDB();
  db.likes.push(like);
  saveDB(db);
  return like;
};

const removeWhere = (predicate: (l: Like) => boolean): void => {
  const db = getDB();
  const before = db.likes.length;
  db.likes = db.likes.filter((l) => !predicate(l));
  if (db.likes.length !== before) saveDB(db);
};

export default { findByTarget, find, save, removeWhere };
