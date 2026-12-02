import { v4 } from 'uuid';
import { HttpError, str } from '../utils/http-error';
import { censor } from '../utils/badwords';
import { PublicUser } from '../users/users.entity';
import usersRepository from '../users/users.repository';
import videosService from '../videos/videos.service';
import videosRepository from '../videos/videos.repository';
import likesService from '../likes/likes.service';
import commentsRepository from './comments.repository';
import { Comment, CommentResponse } from './comments.entity';

const validateText = (value: unknown): string => {
  const text = str(value);
  if (text.length < 1 || text.length > 1000) throw new HttpError(400, 'El comentario debe tener entre 1 y 1000 caracteres');
  return censor(text);
};

/** Palomita azul: el autor del video o un administrador. */
const badgeFor = (userId: string, role: string, videoId: string): 'creator' | 'admin' | null => {
  if (videosRepository.findById(videoId)?.userId === userId) return 'creator';
  return role === 'admin' ? 'admin' : null;
};

const toResponse = (comment: Comment, viewer?: PublicUser): CommentResponse => {
  const { deletedAt, ...rest } = comment;
  const author = usersRepository.findById(comment.userId);
  return {
    ...rest,
    pinned: !!comment.pinned,
    author: author ? { id: author.id, name: author.name, badge: badgeFor(author.id, author.role, comment.videoId) } : null,
    likes: likesService.count('comment', comment.id),
    liked: viewer ? likesService.isLiked(viewer.id, 'comment', comment.id) : false,
  };
};

const byDate = (a: Comment, b: Comment) => a.createdAt.localeCompare(b.createdAt);

const findOrFail = (id: string): Comment => {
  const comment = commentsRepository.findById(id);
  if (!comment) throw new HttpError(404, 'Comentario no encontrado');
  return comment;
};

const insert = (user: PublicUser, videoId: string, parentId: string | null, text: unknown): CommentResponse => {
  const now = new Date().toISOString();
  const comment: Comment = {
    id: v4(),
    videoId,
    parentId,
    userId: user.id,
    text: validateText(text),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  return { ...toResponse(commentsRepository.save(comment), user), replies: [] };
};

const createOnVideo = (user: PublicUser, videoId: string, text: unknown): CommentResponse => {
  videosService.findVisible(user, videoId);
  return insert(user, videoId, null, text);
};

/** Responder un comentario. Las respuestas a respuestas se agrupan bajo el comentario principal. */
const createReply = (user: PublicUser, commentId: string, text: unknown): CommentResponse => {
  const parent = findOrFail(commentId);
  videosService.findVisible(user, parent.videoId);
  return insert(user, parent.videoId, parent.parentId ?? parent.id, text);
};

const getReplies = (viewer: PublicUser | undefined, commentId: string): CommentResponse[] => {
  findOrFail(commentId);
  return commentsRepository
    .findAll()
    .filter((c) => c.parentId === commentId)
    .sort(byDate)
    .map((c) => toResponse(c, viewer));
};

const listByVideo = (viewer: PublicUser | undefined, videoId: string): CommentResponse[] => {
  videosService.findVisible(viewer, videoId);
  const all = commentsRepository.findAll().filter((c) => c.videoId === videoId);
  return all
    .filter((c) => c.parentId === null)
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.createdAt.localeCompare(a.createdAt))
    .map((c) => ({
      ...toResponse(c, viewer),
      replies: all.filter((r) => r.parentId === c.id).sort(byDate).map((r) => toResponse(r, viewer)),
    }));
};

const update = (user: PublicUser, id: string, text: unknown): CommentResponse => {
  const comment = findOrFail(id);
  if (comment.userId !== user.id) throw new HttpError(403, 'Solo puedes editar tus propios comentarios');
  return toResponse(commentsRepository.update(id, { text: validateText(text) })!, user);
};

/** Fija o desfija un comentario principal. Solo el dueño del video o un admin; fijar uno desfija el anterior. */
const togglePin = (user: PublicUser, id: string): CommentResponse => {
  const comment = findOrFail(id);
  const video = videosRepository.findById(comment.videoId);
  if (user.role !== 'admin' && video?.userId !== user.id) throw new HttpError(403, 'Solo el creador del corto puede fijar comentarios');
  if (comment.parentId) throw new HttpError(400, 'Solo se pueden fijar comentarios principales, no respuestas');
  const pin = !comment.pinned;
  if (pin) {
    for (const c of commentsRepository.findAll()) {
      if (c.videoId === comment.videoId && c.pinned && c.id !== id) commentsRepository.update(c.id, { pinned: false }, false);
    }
  }
  return toResponse(commentsRepository.update(id, { pinned: pin }, false)!, user);
};

const softDelete = (predicate: (c: Comment) => boolean) => {
  const ids = commentsRepository.softDeleteWhere(predicate);
  if (ids.length) likesService.removeAllByTarget('comment', ids);
};

const remove = (user: PublicUser, id: string): void => {
  const comment = findOrFail(id);
  const video = videosRepository.findById(comment.videoId);
  const allowed = user.role === 'admin' || comment.userId === user.id || video?.userId === user.id;
  if (!allowed) throw new HttpError(403, 'No puedes eliminar este comentario');
  softDelete((c) => c.id === id || c.parentId === id);
};

const removeAllByVideo = (videoId: string): void => softDelete((c) => c.videoId === videoId);

const removeAllByUser = (userId: string): void => {
  const ids = new Set(commentsRepository.findAll().filter((c) => c.userId === userId).map((c) => c.id));
  softDelete((c) => ids.has(c.id) || (c.parentId !== null && ids.has(c.parentId)));
};

const countByVideo = (videoId: string): number =>
  commentsRepository.findAll().filter((c) => c.videoId === videoId).length;

const exists = (id: string): boolean => !!commentsRepository.findById(id);

export default {
  createOnVideo,
  createReply,
  getReplies,
  listByVideo,
  update,
  togglePin,
  remove,
  removeAllByVideo,
  removeAllByUser,
  countByVideo,
  exists,
};
