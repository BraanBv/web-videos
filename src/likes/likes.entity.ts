export type LikeTarget = 'video' | 'comment';

export interface Like {
  id: string;
  userId: string;
  targetType: LikeTarget;
  targetId: string;
  createdAt: string;
}
