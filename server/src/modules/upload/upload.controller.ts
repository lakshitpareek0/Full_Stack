import { Request, Response, NextFunction } from 'express';
import { UploadService } from './upload.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/appError.js';

export class UploadController {
  public static async uploadSingle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError('No image file provided for upload.', 400);
      }

      const url = await UploadService.uploadBuffer(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname,
      );

      sendSuccess(res, { url }, 'Image uploaded successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  public static async uploadMultiple(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        throw new AppError('No image files provided for upload.', 400);
      }

      const uploadPromises = files.map((f) =>
        UploadService.uploadBuffer(f.buffer, f.mimetype, f.originalname),
      );
      const urls = await Promise.all(uploadPromises);

      sendSuccess(res, { urls }, 'Images uploaded successfully', 201);
    } catch (error) {
      next(error);
    }
  }
}
