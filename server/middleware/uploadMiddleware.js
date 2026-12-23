const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

const IMAGE_MIME_MAP = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const VIDEO_MIME_MAP = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const ALLOWED_MIME_MAP = {
  ...IMAGE_MIME_MAP,
  ...VIDEO_MIME_MAP,
};

const ensureUploadDir = () => {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
};

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );

const configureCloudinary = () => {
  if (!isCloudinaryConfigured()) return false;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: process.env.CLOUDINARY_API_KEY.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });
  return true;
};

const detectMediaType = (mimeType = '') => {
  if (IMAGE_MIME_MAP[mimeType]) return 'image';
  if (VIDEO_MIME_MAP[mimeType]) return 'video';
  return null;
};

const buildSafeFilename = (mimeType) => {
  const ext = ALLOWED_MIME_MAP[mimeType];
  const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  return `${unique}${ext}`;
};

const safeUnlink = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to remove file:', err.message);
    }
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      if (isCloudinaryConfigured()) {
        cb(null, os.tmpdir());
      } else {
        ensureUploadDir();
        cb(null, UPLOAD_DIR);
      }
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIME_MAP[file.mimetype];
    if (!ext) {
      return cb(new Error('Unsupported file type.'));
    }
    cb(null, buildSafeFilename(file.mimetype));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'thumbnail') {
    if (!IMAGE_MIME_MAP[file.mimetype]) {
      const err = new Error('Thumbnail must be a JPEG, PNG, or WebP image.');
      err.statusCode = 400;
      return cb(err, false);
    }
    return cb(null, true);
  }

  if (file.fieldname === 'media') {
    if (!ALLOWED_MIME_MAP[file.mimetype]) {
      const err = new Error(
        'Unsupported media type. Allowed: JPEG, PNG, WebP images and MP4, WebM, MOV videos.'
      );
      err.statusCode = 400;
      return cb(err, false);
    }
    return cb(null, true);
  }

  const err = new Error(`Unexpected upload field: ${file.fieldname}`);
  err.statusCode = 400;
  return cb(err, false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_VIDEO_BYTES,
    files: 2,
  },
});

const cleanupRequestFiles = async (files = {}) => {
  const all = Object.values(files).flat();
  await Promise.all(all.map((f) => safeUnlink(f.path)));
};

const handlePortfolioUpload = (req, res, next) => {
  const uploader = upload.fields([
    { name: 'media', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]);

  uploader(req, res, async (err) => {
    if (err) {
      await cleanupRequestFiles(req.files);
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            message: 'File is too large. Max size is 10 MB for images and 100 MB for videos.',
          });
        }
        return res.status(400).json({ message: err.message || 'Invalid file upload.' });
      }
      return res.status(err.statusCode || 400).json({
        message: err.message || 'Invalid file upload.',
      });
    }

    const mediaFile = req.files?.media?.[0];
    const thumbFile = req.files?.thumbnail?.[0];

    if (mediaFile) {
      const mediaType = detectMediaType(mediaFile.mimetype);
      if (mediaType === 'image' && mediaFile.size > MAX_IMAGE_BYTES) {
        await cleanupRequestFiles(req.files);
        return res.status(400).json({ message: 'Image files must be 10 MB or smaller.' });
      }
      if (mediaType === 'video' && mediaFile.size > MAX_VIDEO_BYTES) {
        await cleanupRequestFiles(req.files);
        return res.status(400).json({ message: 'Video files must be 100 MB or smaller.' });
      }
    }

    if (thumbFile && thumbFile.size > MAX_IMAGE_BYTES) {
      await cleanupRequestFiles(req.files);
      return res.status(400).json({ message: 'Thumbnail image must be 10 MB or smaller.' });
    }

    next();
  });
};

const persistUploadedFile = async (file, folder = 'vj-visuals/portfolio') => {
  if (!file) return null;
  const mediaType = detectMediaType(file.mimetype);

  if (configureCloudinary()) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        resource_type: 'auto',
        folder,
      });
      return {
        url: result.secure_url,
        storageKey: result.public_id,
        storageType: 'cloudinary',
        mediaType: result.resource_type === 'video' ? 'video' : mediaType || 'image',
      };
    } finally {
      await safeUnlink(file.path);
    }
  }

  return {
    url: `/uploads/${file.filename}`,
    storageKey: file.filename,
    storageType: 'local',
    mediaType,
  };
};

const deleteStoredFile = async ({ storageType, storageKey, mediaType = 'image' } = {}) => {
  if (!storageKey) return;

  if (storageType === 'cloudinary') {
    if (!configureCloudinary()) return;
    try {
      await cloudinary.uploader.destroy(storageKey, {
        resource_type: mediaType === 'video' ? 'video' : 'image',
      });
    } catch (err) {
      console.error('Cloudinary delete failed:', err.message);
    }
    return;
  }

  if (storageType === 'local') {
    const safeName = path.basename(String(storageKey));
    const fullPath = path.join(UPLOAD_DIR, safeName);
    if (fullPath.startsWith(UPLOAD_DIR + path.sep)) {
      await safeUnlink(fullPath);
    }
  }
};

ensureUploadDir();

module.exports = {
  UPLOAD_DIR,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  handlePortfolioUpload,
  persistUploadedFile,
  deleteStoredFile,
  cleanupRequestFiles,
  detectMediaType,
  isCloudinaryConfigured,
};
