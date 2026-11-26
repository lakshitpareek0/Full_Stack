import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/appError.js';

// Configure Cloudinary if credentials provided
if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export class UploadService {
  public static async uploadBuffer(fileBuffer: Buffer, mimetype: string, originalname: string): Promise<string> {
    // If Cloudinary is configured with valid credentials
    if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET && env.CLOUDINARY_CLOUD_NAME !== 'demo') {
      return new Promise<string>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'campusloop/listings',
            resource_type: 'image',
          },
          (error, result) => {
            if (error || !result) {
              return reject(new AppError(`Cloudinary upload failed: ${error?.message || 'Unknown error'}`, 500));
            }
            resolve(result.secure_url);
          },
        );

        uploadStream.end(fileBuffer);
      });
    }

    // Fallback: Generate an optimized inline data URI or deterministic placeholder URL for offline/test environments
    // This allows complete functionality in offline or local tests without crashing on missing Cloudinary network access.
    const base64Data = fileBuffer.toString('base64');
    const dataUri = `data:${mimetype};base64,${base64Data}`;
    return dataUri;
  }
}
