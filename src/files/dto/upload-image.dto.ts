import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, IsObject } from 'class-validator';

export class UploadImageDto {
  @ApiProperty({
    description: 'Folder name to upload the image to',
    example: 'employee-system/profile-pictures',
    required: false,
  })
  @IsOptional()
  @IsString()
  folder?: string;

  @ApiProperty({
    description: 'Cloudinary transformations to apply',
    example: { width: 500, height: 500, crop: 'fill' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  transformations?: any;
}

export class UploadMultipleImagesDto {
  @ApiProperty({
    description: 'Folder name to upload the images to',
    example: 'employee-system/gallery',
    required: false,
  })
  @IsOptional()
  @IsString()
  folder?: string;

  @ApiProperty({
    description: 'Cloudinary transformations to apply to all images',
    example: { width: 800, height: 600, crop: 'limit' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  transformations?: any;
}

export class DeleteImageDto {
  @ApiProperty({
    description: 'Public ID of the image to delete',
    example: 'employee-system/profile-pictures/user123',
  })
  @IsString()
  publicId: string;
}

export class DeleteMultipleImagesDto {
  @ApiProperty({
    description: 'Array of public IDs to delete',
    example: [
      'employee-system/profile-pictures/user123',
      'employee-system/gallery/image456',
    ],
  })
  @IsArray()
  @IsString({ each: true })
  publicIds: string[];
}

export class GetImageInfoDto {
  @ApiProperty({
    description: 'Public ID of the image to get info for',
    example: 'employee-system/profile-pictures/user123',
  })
  @IsString()
  publicId: string;
}

export class ListImagesDto {
  @ApiProperty({
    description: 'Folder to list images from',
    example: 'employee-system/profile-pictures',
    required: false,
  })
  @IsOptional()
  @IsString()
  folder?: string;

  @ApiProperty({
    description: 'Maximum number of results to return',
    example: 10,
    required: false,
    default: 10,
  })
  @IsOptional()
  maxResults?: number;
}

export class GenerateImageUrlDto {
  @ApiProperty({
    description: 'Public ID of the image',
    example: 'employee-system/profile-pictures/user123',
  })
  @IsString()
  publicId: string;

  @ApiProperty({
    description: 'Cloudinary transformations to apply',
    example: { width: 300, height: 300, crop: 'fill', quality: 'auto' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  transformations?: any;
}
