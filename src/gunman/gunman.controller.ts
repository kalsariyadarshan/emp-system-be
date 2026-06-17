import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { Response } from 'express';
import { GunmanService } from './gunman.service';
import { PdfGenerationService } from './pdf-generation.service';
import { AadharPdfGenerationService } from './aadhar-pdf-generation.service';
import { CloudinaryService } from '../files/infrastructure/uploader/cloudinary/cloudinary.service';
import { CompanyService } from '../company/company.service';
import { CreateGunmanDto } from './dto/create-gunman.dto';
import { UpdateGunmanDto } from './dto/update-gunman.dto';
import { QueryGunmanDto } from './dto/query-gunman.dto';
import { GunmanDto } from './dto/gunman.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Gunman')
@Controller({
  path: 'gunman',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class GunmanController {
  constructor(
    private readonly gunmanService: GunmanService,
    private readonly pdfGenerationService: PdfGenerationService,
    private readonly aadharPdfGenerationService: AadharPdfGenerationService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly companyService: CompanyService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create gunman' })
  @ApiResponse({
    status: 201,
    description: 'Gunman created successfully',
    type: GunmanDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Gunman with this Aadhar number already exists',
  })
  create(@Body() createGunmanDto: CreateGunmanDto) {
    return this.gunmanService.create(createGunmanDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all gunman records' })
  @ApiResponse({
    status: 200,
    description: 'Gunman records retrieved successfully',
  })
  findAll(@Query() query: QueryGunmanDto) {
    return this.gunmanService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get gunman by ID' })
  @ApiResponse({
    status: 200,
    description: 'Gunman retrieved successfully',
    type: GunmanDto,
  })
  @ApiResponse({ status: 404, description: 'Gunman not found' })
  findOne(@Param('id') id: string) {
    return this.gunmanService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update gunman' })
  @ApiResponse({
    status: 200,
    description: 'Gunman updated successfully',
    type: GunmanDto,
  })
  @ApiResponse({ status: 404, description: 'Gunman not found' })
  @ApiResponse({
    status: 409,
    description: 'Gunman with this Aadhar number already exists',
  })
  update(@Param('id') id: string, @Body() updateGunmanDto: UpdateGunmanDto) {
    return this.gunmanService.update(id, updateGunmanDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete gunman' })
  @ApiResponse({ status: 204, description: 'Gunman deleted successfully' })
  @ApiResponse({ status: 404, description: 'Gunman not found' })
  remove(@Param('id') id: string) {
    return this.gunmanService.remove(id);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Generate PDF for gunman' })
  @ApiResponse({ status: 200, description: 'PDF generated successfully' })
  @ApiResponse({ status: 404, description: 'Gunman not found' })
  async generatePdf(@Param('id') id: string, @Res() res: Response) {
    const gunman = await this.gunmanService.findOne(id);
    const company = await this.companyService.findOne();
    const pdfBuffer = await this.pdfGenerationService.generateGunmanPdf(
      gunman,
      company ?? undefined,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="gunman-${gunman.employeeId || gunman.id}.pdf"`,
      'Content-Length': pdfBuffer.length.toString(),
    });

    res.send(pdfBuffer);
  }

  @Get(':id/aadhar-pdf')
  @ApiOperation({ summary: 'Generate Aadhar card PDF for gunman' })
  @ApiResponse({
    status: 200,
    description: 'Aadhar PDF generated successfully',
  })
  @ApiResponse({ status: 404, description: 'Gunman not found' })
  @ApiResponse({ status: 500, description: 'Aadhar PDF generation failed' })
  async generateAadharPdf(@Param('id') id: string, @Res() res: Response) {
    try {
      const gunman = await this.gunmanService.findOne(id);

      const pdfBuffer = await this.aadharPdfGenerationService.generateAadharPdf(
        gunman.aadharCardFront || '',
        gunman.aadharCardBack || '',
        gunman.bankingDetails,
        gunman.gunmanLicense,
        gunman.renewalDate,
      );

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="aadhar-${gunman.employeeId || gunman.id}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
        'Cache-Control': 'no-cache',
      });

      res.send(pdfBuffer);
    } catch (error) {
      console.error('Aadhar PDF generation error:', error);
      res.status(500).json({
        statusCode: 500,
        message: 'Failed to generate Aadhar PDF. Please try again later.',
        error:
          process.env.NODE_ENV === 'development'
            ? error.message
            : 'Internal server error',
      });
    }
  }

  @Get('export/csv')
  @ApiOperation({ summary: 'Export all gunman records as CSV' })
  @ApiResponse({ status: 200, description: 'CSV file generated successfully' })
  async exportCsv(@Res() res: Response) {
    const csvData = await this.gunmanService.exportToCsv();

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="gunman-export.csv"',
      'Content-Length': csvData.length.toString(),
    });

    res.send(csvData);
  }

  @Post(':id/upload-photo')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload photo for gunman' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Photo uploaded successfully',
  })
  async uploadPhoto(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('No image file provided');
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/photos',
      { width: 800, height: 500, crop: 'limit' },
    );

    // Update gunman with photo URL
    await this.gunmanService.update(id, { photo: result.secure_url });

    return {
      success: true,
      photoUrl: result.secure_url,
      publicId: result.public_id,
    };
  }

  @Post(':id/upload-aadhar-front')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload Aadhar card front for gunman' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Aadhar card front uploaded successfully',
  })
  async uploadAadharFront(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('No image file provided');
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/aadhar',
      { width: 800, height: 500, crop: 'limit' },
    );

    // Update gunman with Aadhar front URL
    await this.gunmanService.update(id, {
      aadharCardFront: result.secure_url,
    });

    return {
      success: true,
      aadharCardFrontUrl: result.secure_url,
      publicId: result.public_id,
    };
  }

  @Post(':id/upload-aadhar-back')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload Aadhar card back for gunman' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Aadhar card back uploaded successfully',
  })
  async uploadAadharBack(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('No image file provided');
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/aadhar',
      { width: 800, height: 500, crop: 'limit' },
    );

    // Update gunman with Aadhar back URL
    await this.gunmanService.update(id, {
      aadharCardBack: result.secure_url,
    });

    return {
      success: true,
      aadharCardBackUrl: result.secure_url,
      publicId: result.public_id,
    };
  }

  @Post(':id/upload-banking-details')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload banking details document for gunman' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Banking details document uploaded successfully',
  })
  async uploadBankingDetails(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('No image file provided');
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/banking',
      { width: 800, height: 600, crop: 'limit' },
    );

    // Update gunman with banking details URL
    await this.gunmanService.update(id, {
      bankingDetails: result.secure_url,
    });

    return {
      success: true,
      bankingDetailsUrl: result.secure_url,
      publicId: result.public_id,
    };
  }

  @Post(':id/upload-gunman-license')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload gunman license document' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Gunman license document uploaded successfully',
  })
  async uploadGunmanLicense(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('No image file provided');
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/license',
      { width: 800, height: 600, crop: 'limit' },
    );

    // Update gunman with gunman license URL
    await this.gunmanService.update(id, {
      gunmanLicense: result.secure_url,
    });

    return {
      success: true,
      gunmanLicenseUrl: result.secure_url,
      publicId: result.public_id,
    };
  }

  @Post(':id/upload-renewal-date')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload renewal date document' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Renewal date document uploaded successfully',
  })
  async uploadRenewalDate(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('No image file provided');
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      'employee-system/gunman/renewal',
      { width: 800, height: 600, crop: 'limit' },
    );

    // Update gunman with renewal date URL
    await this.gunmanService.update(id, {
      renewalDate: result.secure_url,
    });

    return {
      success: true,
      renewalDateUrl: result.secure_url,
      publicId: result.public_id,
    };
  }
}
