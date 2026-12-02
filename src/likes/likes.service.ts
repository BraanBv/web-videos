import { v4 } from 'uuid';
import { HttpError } from '../utils/http-error';
import { PublicUser } from '../users/users.entity';
import videosService from '../videos/videos.service';
import commentsService from '../comments/comments.service';
import likesRepository from './likes.repository';
import { LikeTarget } from './likes.entity';

export interface LikeStatus {
  likes: number;
  liked: boolean;
}

const count = (targetType: LikeTarget, targetId: string): number =>
  likesRepository.findByTarget(targetType, targetId).length;

const isLiked = (userId: string, targetType: LikeTarget, targetId: string): boolean =>
  !!likesRepository.find(userId, targetType, targetId);

const assertTarget = (viewer: PublicUser | undefined, targetType: LikeTarget, targetId: string) => {
  if (targetType === 'video') videosService.findVisible(viewer, targetId);
  else if (!commentsService.exists(targetId)) throw new HttpError(404, 'Comentario no encontrado');
};

const status = (viewer: PublicUser | undefined, targetType: LikeTarget, targetId: string): LikeStatus => {
  assertTarget(viewer, targetType, targetId);
  return {
    likes: count(targetType, targetId),
    liked: viewer ? isLiked(viewer.id, targetType, targetId) : false,
  };
};

/** Da like si no lo había, o lo quita si ya existía. */
const toggle = (user: PublicUser, targetType: LikeTarget, targetId: string): LikeStatus => {
  assertTarget(user, targetType, targetId);
  const existing = likesRepository.find(user.id, targetType, targetId);
  if (existing) {
    likesRepository.removeWhere((l) => l.id === existing.id);
  } else {
    likesRepository.save({ id: v4(), userId: user.id, targetType, targetId, createdAt: new Date().toISOString() });
  }
  return status(user, targetType, targetId);
};

const removeAllByTarget = (targetType: LikeTarget, targetIds: string | string[]): void => {
  const ids = new Set(Array.isArray(targetIds) ? targetIds : [targetIds]);
  likesRepository.removeWhere((l) => l.targetType === targetType && ids.has(l.targetId));
};

export default { count, isLiked, status, toggle, removeAllByTarget };
