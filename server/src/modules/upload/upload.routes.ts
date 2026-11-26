import { Router } from 'express';
import multer from 'multer';
import { UploadController } from './upload.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { AppError } from '../../utils/appError.js';

const storage = multer.memoryStorage();

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type. Only JPEG, PNG, WEBP, and GIF images are allowed.', 400));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
});

const router = Router();

router.post('/single', authenticate, upload.single('image'), UploadController.uploadSingle);
router.post('/multiple', authenticate, upload.array('images', 10), UploadController.uploadMultiple);

export const uploadRoutes = router;
