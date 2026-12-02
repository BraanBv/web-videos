export interface Comment {
  id: string;
  videoId: string;
  /** null = comentario al video; id = respuesta a otro comentario. */
  parentId: string | null;
  userId: string;
  text: string;
  /** Fijado por el dueño del video (o un admin). Solo comentarios principales; uno por video. */
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CommentResponse extends Omit<Comment, 'deletedAt'> {
  author: { id: string; name: string; badge: 'creator' | 'admin' | null } | null;
  pinned: boolean;
  likes: number;
  liked: boolean;
  replies?: CommentResponse[];
}
