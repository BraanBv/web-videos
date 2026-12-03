import { v4 } from 'uuid';
import { config } from '../config';
import { HttpError, str } from '../utils/http-error';
import { censor } from '../utils/badwords';
import { removeUpload } from '../middleware/multer.middleware';
import { PublicUser } from '../users/users.entity';
import usersRepository from '../users/users.repository';
import likesService from '../likes/likes.service';
import commentsService from '../comments/comments.service';
import videosRepository from './videos.repository';
import { Video, VideoResponse, VideoStatus } from './videos.entity';
import { isSemester, isSpecialty, SEMESTERS, Specialty, SPECIALTIES } from './groups';

/** Datos que llegan del formulario (multipart) al crear o editar un video. */
export interface VideoDto {
  title?: unknown;
  description?: unknown;
  semester?: unknown;
  specialty?: unknown;
  teamSize?: unknown;
  teamMembers?: unknown;
}

export interface VideoFiles {
  video?: Express.Multer.File | undefined;
  thumbnail?: Express.Multer.File | undefined;
}

// ---------- Validación ----------

const validateGroup = (semesterValue: unknown, specialtyValue: unknown): { semester: number; specialty: Specialty } => {
  const semester = Number(str(semesterValue) || semesterValue);
  if (!isSemester(semester)) throw new HttpError(400, 'Selecciona el semestre del grupo (1°, 3° o 5°)');
  const specialty = str(specialtyValue);
  if (!isSpecialty(specialty)) throw new HttpError(400, 'Selecciona la especialidad: Ejecutivo Bilingüe o Computación');
  return { semester, specialty };
};

const validateTitle = (value: unknown): string => {
  const title = str(value);
  if (title.length < 3 || title.length > 100) throw new HttpError(400, 'El título debe tener entre 3 y 100 caracteres');
  return censor(title);
};

const validateDescription = (value: unknown): string => {
  const description = str(value);
  if (description.length > 2000) throw new HttpError(400, 'La descripción no puede superar 2000 caracteres');
  return censor(description);
};

const validateTeam = (sizeValue: unknown, membersValue: unknown): { teamSize: number; teamMembers: string[] } => {
  const teamSize = Number(str(sizeValue) || sizeValue);
  if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > config.maxTeamSize)
    throw new HttpError(400, `El número de integrantes debe ser un entero entre 1 y ${config.maxTeamSize}`);

  let raw: unknown = membersValue;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      throw new HttpError(400, 'La lista de integrantes es inválida');
    }
  }
  if (!Array.isArray(raw)) throw new HttpError(400, 'Debes indicar el nombre de cada integrante');

  const teamMembers = raw.map(str);
  if (teamMembers.length !== teamSize)
    throw new HttpError(400, `Indicaste ${teamSize} integrantes pero escribiste ${teamMembers.length} nombres`);
  if (teamMembers.some((n) => n.length < 2 || n.length > 60))
    throw new HttpError(400, 'Cada nombre de integrante debe tener entre 2 y 60 caracteres');

  return { teamSize, teamMembers: teamMembers.map(censor) };
};

const validateThumbnail = (file: Express.Multer.File | undefined) => {
  if (file && file.size > config.maxThumbnailSize) throw new HttpError(400, 'La miniatura no puede pesar más de 5 MB');
};

// ---------- Helpers ----------

const canManage = (viewer: PublicUser | undefined, video: Video) =>
  !!viewer && (viewer.role === 'admin' || viewer.id === video.userId);

/** Los videos anteriores a la aprobación previa no tienen status: cuentan como aprobados. */
export const statusOf = (video: Video): VideoStatus => video.status ?? 'approved';

/** Visible en el catálogo para cualquiera: aprobado y no oculto por reportes. */
const isPublic = (video: Video) => !video.hidden && statusOf(video) === 'approved';

const deleteFiles = (video: Pick<Video, 'filename' | 'thumbnailFilename'>) => {
  removeUpload(video.filename);
  removeUpload(video.thumbnailFilename);
};

export const toVideoResponse = (video: Video, viewer?: PublicUser): VideoResponse => {
  const { filename, thumbnailFilename, deletedAt, ...rest } = video;
  const author = usersRepository.findById(video.userId);
  return {
    ...rest,
    // Un semestre que ya no existe (p. ej. 6°) se muestra como "sin grupo" para que lo reasignen.
    semester: isSemester(video.semester) ? video.semester : null,
    specialty: video.specialty ?? null,
    status: statusOf(video),
    rejectionReason: video.rejectionReason ?? null,
    views: video.views ?? 0,
    videoUrl: `/uploads/${filename}`,
    thumbnailUrl: `/uploads/${thumbnailFilename}`,
    author: author ? { id: author.id, name: author.name } : null,
    likes: likesService.count('video', video.id),
    liked: viewer ? likesService.isLiked(viewer.id, 'video', video.id) : false,
    commentsCount: commentsService.countByVideo(video.id),
  };
};

/** Busca un video visible para quien lo consulta (ocultos, pendientes o rechazados solo los ven su dueño o un admin). */
const findVisible = (viewer: PublicUser | undefined, id: string): Video => {
  const video = videosRepository.findById(id);
  if (!video || (!isPublic(video) && !canManage(viewer, video))) throw new HttpError(404, 'Video no encontrado');
  return video;
};

// ---------- Casos de uso ----------

const create = (user: PublicUser, dto: VideoDto, files: VideoFiles): VideoResponse => {
  try {
    if (!files.video) throw new HttpError(400, 'Debes subir el archivo de video');
    if (!files.thumbnail) throw new HttpError(400, 'Debes subir una miniatura para el video');
    validateThumbnail(files.thumbnail);

    const now = new Date().toISOString();
    const video: Video = {
      id: v4(),
      title: validateTitle(dto.title),
      ...validateGroup(dto.semester, dto.specialty),
      description: validateDescription(dto.description),
      ...validateTeam(dto.teamSize, dto.teamMembers),
      filename: files.video.filename,
      thumbnailFilename: files.thumbnail.filename,
      userId: user.id,
      // Lo que sube un admin se publica directo; lo de un Creador espera aprobación.
      status: user.role === 'admin' ? 'approved' : 'pending',
      rejectionReason: null,
      views: 0,
      hidden: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    return toVideoResponse(videosRepository.save(video), user);
  } catch (error) {
    // Si algo falla, no dejamos archivos huérfanos en disco.
    removeUpload(files.video?.filename);
    removeUpload(files.thumbnail?.filename);
    throw error;
  }
};

export interface ListOptions {
  mine?: boolean;
  semester?: number | undefined;
  specialty?: string | undefined;
}

/** Videos del catálogo: aprobados. Los admins también ven los ocultos por reportes; los pendientes van a su propia cola. */
const publicVideos = (viewer: PublicUser | undefined): Video[] =>
  videosRepository
    .findAll()
    .filter((v) => statusOf(v) === 'approved' && (viewer?.role === 'admin' || !v.hidden));

const list = (viewer: PublicUser | undefined, opts: ListOptions = {}): VideoResponse[] => {
  let videos: Video[];
  if (opts.mine) {
    if (!viewer) throw new HttpError(401, 'Debes iniciar sesión');
    videos = videosRepository.findAll().filter((v) => v.userId === viewer.id);
  } else {
    videos = publicVideos(viewer);
  }
  if (opts.semester !== undefined) videos = videos.filter((v) => v.semester === opts.semester);
  if (opts.specialty !== undefined) videos = videos.filter((v) => v.specialty === opts.specialty);
  return videos
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((v) => toVideoResponse(v, viewer));
};

const getById = (viewer: PublicUser | undefined, id: string): VideoResponse =>
  toVideoResponse(findVisible(viewer, id), viewer);

const update = (viewer: PublicUser, id: string, dto: VideoDto, files: VideoFiles): VideoResponse => {
  try {
    if (files.video) throw new HttpError(400, 'No se puede reemplazar el archivo de video; elimina y vuelve a subirlo');
    const video = findVisible(viewer, id);
    if (!canManage(viewer, video)) throw new HttpError(403, 'Solo el dueño del video o un admin pueden editarlo');
    validateThumbnail(files.thumbnail);

    const changes: Partial<Video> = {};
    if (dto.title !== undefined) changes.title = validateTitle(dto.title);
    if (dto.description !== undefined) changes.description = validateDescription(dto.description);
    if (dto.semester !== undefined || dto.specialty !== undefined) {
      Object.assign(changes, validateGroup(dto.semester ?? video.semester, dto.specialty ?? video.specialty));
    }
    if (dto.teamSize !== undefined || dto.teamMembers !== undefined) {
      Object.assign(changes, validateTeam(dto.teamSize ?? video.teamSize, dto.teamMembers ?? video.teamMembers));
    }
    if (files.thumbnail) changes.thumbnailFilename = files.thumbnail.filename;
    // Un corto aprobado vuelve a revisión si un no-admin cambia la miniatura; uno rechazado, con cualquier cambio.
    if (viewer.role !== 'admin') {
      const status = statusOf(video);
      if ((status === 'approved' && files.thumbnail) || status === 'rejected') {
        changes.status = 'pending';
        changes.rejectionReason = null;
      }
    }

    const updated = videosRepository.update(id, changes)!;
    if (files.thumbnail) removeUpload(video.thumbnailFilename);
    return toVideoResponse(updated, viewer);
  } catch (error) {
    removeUpload(files.video?.filename);
    removeUpload(files.thumbnail?.filename);
    throw error;
  }
};

/** Borrado lógico del registro + borrado físico de los archivos. */
const softDelete = (video: Video) => {
  videosRepository.update(video.id, { deletedAt: new Date().toISOString() });
  commentsService.removeAllByVideo(video.id);
  likesService.removeAllByTarget('video', video.id);
  deleteFiles(video);
};

const remove = (viewer: PublicUser, id: string): void => {
  const video = findVisible(viewer, id);
  if (!canManage(viewer, video)) throw new HttpError(403, 'Solo el dueño del video o un admin pueden eliminarlo');
  softDelete(video);
};

const removeById = (id: string): void => {
  const video = videosRepository.findById(id);
  if (video) softDelete(video);
};

const removeAllByUser = (userId: string): void => {
  videosRepository.findAll().filter((v) => v.userId === userId).forEach(softDelete);
};

const setHidden = (id: string, hidden: boolean): void => {
  videosRepository.update(id, { hidden });
};

const exists = (id: string): boolean => !!videosRepository.findById(id);

/** Cola de aprobación para el admin, del más antiguo al más reciente. */
const listPending = (admin: PublicUser): VideoResponse[] =>
  videosRepository
    .findAll()
    .filter((v) => statusOf(v) === 'pending')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((v) => toVideoResponse(v, admin));

const countPending = (): number => videosRepository.findAll().filter((v) => statusOf(v) === 'pending').length;

const moderate = (admin: PublicUser, id: string, action: unknown, reasonValue: unknown): VideoResponse => {
  const video = videosRepository.findById(id);
  if (!video) throw new HttpError(404, 'Video no encontrado');
  let changes: Partial<Video>;
  if (action === 'approve') changes = { status: 'approved', rejectionReason: null };
  else if (action === 'reject') {
    const reason = str(reasonValue);
    if (reason.length < 3 || reason.length > 300) throw new HttpError(400, 'Explica al equipo por qué se rechaza (3 a 300 caracteres)');
    changes = { status: 'rejected', rejectionReason: censor(reason) };
  } else throw new HttpError(400, 'La acción debe ser "approve" o "reject"');
  return toVideoResponse(videosRepository.update(id, changes)!, admin);
};

/** Suma una vista. No cuenta al dueño ni a la misma IP en el mismo video durante 30 min. */
const VIEW_WINDOW_MS = 30 * 60 * 1000;
const recentViews = new Map<string, number>();
setInterval(() => {
  const now = Date.now();
  for (const [key, at] of recentViews) if (now - at > VIEW_WINDOW_MS) recentViews.delete(key);
}, 10 * 60 * 1000).unref();

const addView = (viewer: PublicUser | undefined, id: string, ip: string): { views: number; counted: boolean } => {
  const video = findVisible(viewer, id);
  const views = video.views ?? 0;
  if (!isPublic(video) || viewer?.id === video.userId) return { views, counted: false };
  const key = `${ip}|${id}`;
  const last = recentViews.get(key);
  if (last && Date.now() - last < VIEW_WINDOW_MS) return { views, counted: false };
  recentViews.set(key, Date.now());
  videosRepository.update(id, { views: views + 1 }, false);
  return { views: views + 1, counted: true };
};

/** Video público para la vista previa al compartir (o undefined). */
const findPublic = (id: string): Video | undefined => {
  const video = videosRepository.findById(id);
  return video && isPublic(video) ? video : undefined;
};

/** Semestres y especialidades con el número de cortos visibles en cada combinación. */
const groups = (viewer: PublicUser | undefined) => {
  const videos = publicVideos(viewer);
  return {
    semesters: [...SEMESTERS],
    specialties: SPECIALTIES,
    counts: SEMESTERS.flatMap((semester) =>
      SPECIALTIES.map(({ key }) => ({
        semester,
        specialty: key,
        count: videos.filter((v) => v.semester === semester && v.specialty === key).length,
      })),
    ),
    total: videos.length,
  };
};

export default {
  create,
  list,
  groups,
  getById,
  update,
  remove,
  removeById,
  removeAllByUser,
  setHidden,
  exists,
  findVisible,
  listPending,
  countPending,
  moderate,
  addView,
  findPublic,
};
