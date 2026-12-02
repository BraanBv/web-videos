import fs from 'fs';
import path from 'path';
import { config } from '../config';
import type { Video } from '../videos/videos.entity';
import type { User } from '../users/users.entity';
import type { Comment } from '../comments/comments.entity';
import type { Like } from '../likes/likes.entity';
import type { Report } from '../reports/reports.entity';

export interface DB {
  videos: Video[];
  users: User[];
  comments: Comment[];
  likes: Like[];
  reports: Report[];
}

const DB_PATH = path.join(config.dataDir, 'database.json');

const emptyDB = (): DB => ({
  videos: [],
  users: [],
  comments: [],
  likes: [],
  reports: [],
});

export const getDB = (): DB => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')) as Partial<DB>;
    // Rellena colecciones que no existan en bases de datos antiguas.
    return { ...emptyDB(), ...data };
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      fs.mkdirSync(config.dataDir, { recursive: true });
      const db = emptyDB();
      saveDB(db);
      console.log(`DB creada en ${DB_PATH}`);
      return db;
    }
    throw error;
  }
};

export const saveDB = (data: DB): void => {
  // Escritura atómica: se escribe a un archivo temporal y luego se renombra.
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, DB_PATH);
};
