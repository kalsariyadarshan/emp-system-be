import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { AllConfigType } from '../../../../config/config.type';

@Injectable()
export class CloudinaryService {
  constructor(private configService: ConfigService<AllConfigType>) {
    const fileConfig = this.configService.getOrThrow('file', { infer: true });

    cloudinary.config({
      cloud_name: fileConfig.cloudinaryCloudName,
      api_key: fileConfig.cloudinaryApiKey,
      api_secret: fileConfig.cloudinaryApiSecret,
    });
  }

  async uploadImage(
    file: Express.Multer.File,
    folder?: string,
    transformations?: any,
  ): Promise<{
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
    format: string;
    bytes: number;
  }> {
    return new Promise((resolve, reject) => {
      const uploadOptions: any = {
        resource_type: 'image',
        folder: folder || 'employee-system',
        transformation: transformations || [],
      };

      cloudinary.uploader
        .upload_stream(uploadOptions, (error, result) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve({
              public_id: result.public_id,
              secure_url: result.secure_url,
              width: result.width,
              height: result.height,
              format: result.format,
              bytes: result.bytes,
            });
          } else {
            reject(new Error('Upload failed: No result returned'));
          }
        })
        .end(file.buffer);
    });
  }

  async uploadMultipleImages(
    files: Express.Multer.File[],
    folder?: string,
    transformations?: any,
  ): Promise<
    Array<{
      public_id: string;
      secure_url: string;
      width: number;
      height: number;
      format: string;
      bytes: number;
    }>
  > {
    const uploadPromises = files.map((file) =>
      this.uploadImage(file, folder, transformations),
    );

    return Promise.all(uploadPromises);
  }

  async deleteImage(publicId: string): Promise<{ result: string }> {
    try {
      return await new Promise<{ result: string }>((resolve, reject) => {
        void cloudinary.uploader.destroy(publicId, (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result || { result: 'ok' });
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async deleteMultipleImages(publicIds: string[]): Promise<{ result: string }> {
    try {
      return await new Promise<{ result: string }>((resolve, reject) => {
        void cloudinary.api.delete_resources(publicIds, (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result || { result: 'ok' });
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getImageInfo(publicId: string): Promise<any> {
    try {
      return await new Promise<any>((resolve, reject) => {
        void cloudinary.api.resource(publicId, (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result || {});
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async listImages(folder?: string, maxResults: number = 10): Promise<any> {
    try {
      return await new Promise<any>((resolve, reject) => {
        const options: any = {
          max_results: maxResults,
          type: 'upload',
        };

        if (folder) {
          options.prefix = folder;
        }

        void cloudinary.api.resources(options, (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result || { resources: [], total_count: 0 });
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  generateImageUrl(publicId: string, transformations?: any): string {
    return cloudinary.url(publicId, {
      secure: true,
      transformation: transformations || [],
    });
  }

  generateSignedUploadUrl(folder?: string, transformations?: any): string {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const params = {
      folder: folder || 'employee-system',
      timestamp,
      transformation: transformations || [],
    };

    const fileConfig = this.configService.getOrThrow('file', { infer: true });
    return cloudinary.utils.api_sign_request(
      params,
      fileConfig.cloudinaryApiSecret || '',
    );
  }
}
