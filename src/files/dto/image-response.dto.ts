import { ApiProperty } from '@nestjs/swagger';

export class ImageUploadResponseDto {
  @ApiProperty({
    description: 'Public ID of the uploaded image',
    example: 'employee-system/profile-pictures/user123',
  })
  public_id: string;

  @ApiProperty({
    description: 'Secure URL of the uploaded image',
    example:
      'https://res.cloudinary.com/your-cloud/image/upload/v1234567890/employee-system/profile-pictures/user123.jpg',
  })
  secure_url: string;

  @ApiProperty({
    description: 'Width of the image in pixels',
    example: 800,
  })
  width: number;

  @ApiProperty({
    description: 'Height of the image in pixels',
    example: 600,
  })
  height: number;

  @ApiProperty({
    description: 'Format of the image',
    example: 'jpg',
  })
  format: string;

  @ApiProperty({
    description: 'Size of the image in bytes',
    example: 245760,
  })
  bytes: number;
}

export class MultipleImagesUploadResponseDto {
  @ApiProperty({
    description: 'Array of uploaded images',
    type: [ImageUploadResponseDto],
  })
  images: ImageUploadResponseDto[];

  @ApiProperty({
    description: 'Total number of images uploaded',
    example: 3,
  })
  total: number;
}

export class DeleteImageResponseDto {
  @ApiProperty({
    description: 'Result of the deletion operation',
    example: 'ok',
  })
  result: string;
}

export class ImageInfoResponseDto {
  @ApiProperty({
    description: 'Public ID of the image',
    example: 'employee-system/profile-pictures/user123',
  })
  public_id: string;

  @ApiProperty({
    description: 'Secure URL of the image',
    example:
      'https://res.cloudinary.com/your-cloud/image/upload/v1234567890/employee-system/profile-pictures/user123.jpg',
  })
  secure_url: string;

  @ApiProperty({
    description: 'Width of the image in pixels',
    example: 800,
  })
  width: number;

  @ApiProperty({
    description: 'Height of the image in pixels',
    example: 600,
  })
  height: number;

  @ApiProperty({
    description: 'Format of the image',
    example: 'jpg',
  })
  format: string;

  @ApiProperty({
    description: 'Size of the image in bytes',
    example: 245760,
  })
  bytes: number;

  @ApiProperty({
    description: 'Date when the image was uploaded',
    example: '2023-12-01T10:30:00Z',
  })
  created_at: string;

  @ApiProperty({
    description: 'Folder where the image is stored',
    example: 'employee-system/profile-pictures',
  })
  folder: string;
}

export class ListImagesResponseDto {
  @ApiProperty({
    description: 'Array of image resources',
    type: [ImageInfoResponseDto],
  })
  resources: ImageInfoResponseDto[];

  @ApiProperty({
    description: 'Total number of images found',
    example: 25,
  })
  total_count: number;

  @ApiProperty({
    description: 'Next cursor for pagination',
    example: 'abc123def456',
    required: false,
  })
  next_cursor?: string;
}

export class GenerateImageUrlResponseDto {
  @ApiProperty({
    description: 'Generated image URL with transformations',
    example:
      'https://res.cloudinary.com/your-cloud/image/upload/w_300,h_300,c_fill,q_auto/employee-system/profile-pictures/user123.jpg',
  })
  url: string;

  @ApiProperty({
    description: 'Public ID of the image',
    example: 'employee-system/profile-pictures/user123',
  })
  public_id: string;

  @ApiProperty({
    description: 'Applied transformations',
    example: { width: 300, height: 300, crop: 'fill', quality: 'auto' },
  })
  transformations: any;
}
