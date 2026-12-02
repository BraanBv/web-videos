import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { config } from '../config';
import { HttpError } from '../utils/http-error';

export const uploadDir = path.join(config.dataDir, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const VIDEO_EXT = ['.mp4', '.webm', '.mov', '.m4v'];
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

const storage: multer.StorageEngine = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix: string = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const fileFilter: multer.Options['fileFilter'] = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.fieldname === 'video') {
    if (file.mimetype.startsWith('video/') && VIDEO_EXT.includes(ext)) return cb(null, true);
    return cb(new HttpError(400, 'El video debe ser MP4, WEBM o MOV'));
  }
  if (file.fieldname === 'thumbnail') {
    if (file.mimetype.startsWith('image/') && IMAGE_EXT.includes(ext)) return cb(null, true);
    return cb(new HttpError(400, 'La miniatura debe ser JPG, PNG o WEBP'));
  }
  cb(new HttpError(400, `Campo de archivo inesperado: ${file.fieldname}`));
};

export const upload: multer.Multer = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.maxVideoSize, files: 2 },
});

export const videoUpload = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

export const removeUpload = (filename: string | undefined | null): void => {
  if (!filename) return;
  fs.rm(path.join(uploadDir, path.basename(filename)), { force: true }, () => {});
};
