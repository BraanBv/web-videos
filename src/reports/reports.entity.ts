export type ReportStatus = 'pending' | 'resolved';

export interface Report {
  id: string;
  videoId: string;
  userId: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
  resolvedAt: string | null;
}
