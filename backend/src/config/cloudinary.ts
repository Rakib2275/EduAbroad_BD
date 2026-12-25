import { v2 as cloudinary } from 'cloudinary';
import { env } from './env';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  resourceType?: string;
}

export const uploadToCloudinary = async (
  buffer: Buffer,
  folder: string,
  publicIdPrefix?: string
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `eduabroad-bd/${folder}`,
        public_id: publicIdPrefix ? `${publicIdPrefix}-${Date.now()}` : undefined,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          return reject(error ?? new Error('Cloudinary upload failed'));
        }
        resolve({
          publicId: result.public_id,
          url: result.secure_url,
          resourceType: result.resource_type,
        });
      }
    );

    uploadStream.end(buffer);
  });
};

export const uploadDocumentToCloudinary = async (
  buffer: Buffer,
  folder: string,
  publicIdPrefix?: string
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `eduabroad-bd/${folder}`,
        public_id: publicIdPrefix ? `${publicIdPrefix}-${Date.now()}` : undefined,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error || !result) {
          return reject(error ?? new Error('Cloudinary document upload failed'));
        }
        resolve({
          publicId: result.public_id,
          url: result.secure_url,
          resourceType: result.resource_type,
        });
      }
    );

    uploadStream.end(buffer);
  });
};

export const deleteFromCloudinary = async (
  publicId: string,
  resourceType: 'image' | 'raw' | 'video' = 'image'
): Promise<void> => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

export { cloudinary };
