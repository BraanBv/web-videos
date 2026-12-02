export interface Comment {
  id: string;
  videoId: string;
  /** null = comentario al video; id = respuesta a otro comentario. */
  parentId: string | null;
  userId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CommentResponse extends Omit<Comment, 'deletedAt'> {
  author: { id: string; name: string } | null;
  likes: number;
  liked: boolean;
  replies?: CommentResponse[];
}
