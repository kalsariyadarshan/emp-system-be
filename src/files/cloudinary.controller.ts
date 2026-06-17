import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CloudinaryService } from './infrastructure/uploader/cloudinary/cloudinary.service';
import {
  UploadImageDto,
  UploadMultipleImagesDto,
  DeleteImageDto,
  DeleteMultipleImagesDto,
  ListImagesDto,
  GenerateImageUrlDto,
} from './dto/upload-image.dto';
import {
  ImageUploadResponseDto,
  MultipleImagesUploadResponseDto,
  DeleteImageResponseDto,
  ImageInfoResponseDto,
  ListImagesResponseDto,
  GenerateImageUrlResponseDto,
} from './dto/image-response.dto';

@ApiTags('Cloudinary Images')
@Controller({
  path: 'cloudinary',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class CloudinaryController {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload a single image to Cloudinary' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadImageDto,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      uploadDto.folder,
      uploadDto.transformations,
    );
  }

  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('images', 10)) // Max 10 files
  @ApiOperation({ summary: 'Upload multiple images to Cloudinary' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Images uploaded successfully',
    type: MultipleImagesUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadMultipleImages(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadDto: UploadMultipleImagesDto,
  ): Promise<MultipleImagesUploadResponseDto> {
    if (!files || files.length === 0) {
      throw new Error('No image files provided');
    }

    const images = await this.cloudinaryService.uploadMultipleImages(
      files,
      uploadDto.folder,
      uploadDto.transformations,
    );

    return {
      images,
      total: images.length,
    };
  }

  @Delete('delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a single image from Cloudinary' })
  @ApiResponse({
    status: 200,
    description: 'Image deleted successfully',
    type: DeleteImageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteImage(
    @Body() deleteDto: DeleteImageDto,
  ): Promise<DeleteImageResponseDto> {
    return this.cloudinaryService.deleteImage(deleteDto.publicId);
  }

  @Delete('delete-multiple')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete multiple images from Cloudinary' })
  @ApiResponse({
    status: 200,
    description: 'Images deleted successfully',
    type: DeleteImageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteMultipleImages(
    @Body() deleteDto: DeleteMultipleImagesDto,
  ): Promise<DeleteImageResponseDto> {
    return this.cloudinaryService.deleteMultipleImages(deleteDto.publicIds);
  }

  @Get('info/:publicId')
  @ApiOperation({ summary: 'Get information about a specific image' })
  @ApiResponse({
    status: 200,
    description: 'Image information retrieved successfully',
    type: ImageInfoResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Image not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getImageInfo(
    @Param('publicId') publicId: string,
  ): Promise<ImageInfoResponseDto> {
    return this.cloudinaryService.getImageInfo(publicId);
  }

  @Get('list')
  @ApiOperation({ summary: 'List images from Cloudinary' })
  @ApiResponse({
    status: 200,
    description: 'Images listed successfully',
    type: ListImagesResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async listImages(
    @Query() listDto: ListImagesDto,
  ): Promise<ListImagesResponseDto> {
    return this.cloudinaryService.listImages(
      listDto.folder,
      listDto.maxResults || 10,
    );
  }

  @Post('generate-url')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate a transformed image URL' })
  @ApiResponse({
    status: 200,
    description: 'Image URL generated successfully',
    type: GenerateImageUrlResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  generateImageUrl(
    @Body() generateDto: GenerateImageUrlDto,
  ): GenerateImageUrlResponseDto {
    const url = this.cloudinaryService.generateImageUrl(
      generateDto.publicId,
      generateDto.transformations,
    );

    return {
      url,
      public_id: generateDto.publicId,
      transformations: generateDto.transformations || {},
    };
  }

  @Post('upload-biodata-photo')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload photo for biodata (direct upload)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Photo uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadBiodataPhoto(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/biodata/photos',
      { width: 350, height: 450, crop: 'fill', aspect_ratio: '7:9' },
    );
  }

  @Post('upload-biodata-aadhar-front')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload Aadhar card front for biodata (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Aadhar card front uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadBiodataAadharFront(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/biodata/aadhar',
      { width: 860, height: 540, crop: 'fill', aspect_ratio: '86:54' },
    );
  }

  @Post('upload-biodata-aadhar-back')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload Aadhar card back for biodata (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Aadhar card back uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadBiodataAadharBack(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/biodata/aadhar',
      { width: 860, height: 540, crop: 'fill', aspect_ratio: '86:54' },
    );
  }

  @Post('upload-company-logo')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload company logo (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Company logo uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadCompanyLogo(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/company/logos',
      {},
    );
  }

  @Post('upload-biodata-banking-details')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload banking details document for biodata (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Banking details document uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadBiodataBankingDetails(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/biodata/banking',
      { width: 860, height: 540, crop: 'fill', aspect_ratio: '86:54' },
    );
  }

  // Gunman upload endpoints
  @Post('upload-gunman-photo')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload photo for gunman (direct upload)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Gunman photo uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadGunmanPhoto(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/photos',
      { width: 350, height: 450, crop: 'fill', aspect_ratio: '7:9' },
    );
  }

  @Post('upload-gunman-aadhar-front')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload Aadhar card front for gunman (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Gunman Aadhar card front uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadGunmanAadharFront(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/aadhar',
      { width: 860, height: 540, crop: 'fill', aspect_ratio: '86:54' },
    );
  }

  @Post('upload-gunman-aadhar-back')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload Aadhar card back for gunman (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Gunman Aadhar card back uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadGunmanAadharBack(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/aadhar',
      { width: 860, height: 540, crop: 'fill', aspect_ratio: '86:54' },
    );
  }

  @Post('upload-gunman-banking-details')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload banking details document for gunman (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Gunman banking details document uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadGunmanBankingDetails(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/banking',
      { width: 860, height: 540, crop: 'fill', aspect_ratio: '86:54' },
    );
  }

  @Post('upload-gunman-license')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload gunman license document (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Gunman license document uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadGunmanLicense(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/license',
      { width: 800, height: 600, crop: 'limit' },
    );
  }

  @Post('upload-gunman-renewal-date')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Upload gunman renewal date document (direct upload)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Gunman renewal date document uploaded successfully',
    type: ImageUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadGunmanRenewalDate(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImageUploadResponseDto> {
    if (!file) {
      throw new Error('No image file provided');
    }

    return this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/renewal',
      { width: 800, height: 600, crop: 'limit' },
    );
  }
}
