import type { Specialty } from './groups';

export interface Video {
  id: string;
  title: string;
  description: string;
  /** Semestre del grupo (1–6). null en videos subidos antes de existir los grupos. */
  semester: number | null;
  specialty: Specialty | null;
  /** Número de integrantes del equipo que hizo el cortometraje. */
  teamSize: number;
  /** Nombres de los integrantes (su cantidad siempre es igual a teamSize). */
  teamMembers: string[];
  filename: string;
  thumbnailFilename: string;
  userId: string;
  /** Oculto automáticamente por reportes hasta que un admin lo revise. */
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface VideoResponse extends Omit<Video, 'filename' | 'thumbnailFilename' | 'deletedAt'> {
  videoUrl: string;
  thumbnailUrl: string;
  author: { id: string; name: string } | null;
  likes: number;
  liked: boolean;
  commentsCount: number;
}
