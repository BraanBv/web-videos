import { getDB, saveDB } from '../database/database';
import { Report } from './reports.entity';

const findPending = (): Report[] => getDB().reports.filter((r) => r.status === 'pending');

const save = (report: Report): Report => {
  const db = getDB();
  db.reports.push(report);
  saveDB(db);
  return report;
};

const resolveByVideo = (videoId: string): void => {
  const db = getDB();
  const now = new Date().toISOString();
  for (const r of db.reports) {
    if (r.videoId === videoId && r.status === 'pending') {
      r.status = 'resolved';
      r.resolvedAt = now;
    }
  }
  saveDB(db);
};

export default { findPending, save, resolveByVideo };
