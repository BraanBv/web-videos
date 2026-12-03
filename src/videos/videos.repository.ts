import { getDB, saveDB } from '../database/database';
import { Video } from './videos.entity';

const findAll = (): Video[] => getDB().videos.filter((v) => !v.deletedAt);

const findById = (id: string): Video | undefined => findAll().find((v) => v.id === id);

const save = (video: Video): Video => {
  const db = getDB();
  db.videos.push(video);
  saveDB(db);
  return video;
};

/** `touch = false` no cambia updatedAt (p. ej. al sumar una vista). */
const update = (id: string, changes: Partial<Video>, touch = true): Video | undefined => {
  const db = getDB();
  const video = db.videos.find((v) => v.id === id && !v.deletedAt);
  if (!video) return undefined;
  Object.assign(video, changes, touch ? { updatedAt: new Date().toISOString() } : {});
  saveDB(db);
  return video;
};

export default { findAll, findById, save, update };
