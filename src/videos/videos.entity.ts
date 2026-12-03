import type { Specialty } from './groups';

/** pending: espera aprobación de un admin · approved: publicado · rejected: rechazado con motivo. */
export type VideoStatus = 'pending' | 'approved' | 'rejected';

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
  /** Sin valor en videos anteriores a la aprobación previa: cuentan como aprobados. */
  status?: VideoStatus;
  rejectionReason?: string | null;
  views?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface VideoResponse extends Omit<Video, 'filename' | 'thumbnailFilename' | 'deletedAt'> {
  videoUrl: string;
  thumbnailUrl: string;
  status: VideoStatus;
  rejectionReason: string | null;
  views: number;
  author: { id: string; name: string } | null;
  likes: number;
  liked: boolean;
  commentsCount: number;
}
