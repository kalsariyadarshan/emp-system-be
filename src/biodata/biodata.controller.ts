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
import { BiodataService } from './biodata.service';
import { PdfGenerationService } from './pdf-generation.service';
import { AadharPdfGenerationService } from './aadhar-pdf-generation.service';
import { CloudinaryService } from '../files/infrastructure/uploader/cloudinary/cloudinary.service';
import { CompanyService } from '../company/company.service';
import { CreateBiodataDto } from './dto/create-biodata.dto';
import { UpdateBiodataDto } from './dto/update-biodata.dto';
import { QueryBiodataDto } from './dto/query-biodata.dto';
import { BiodataDto } from './dto/biodata.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Biodata')
@Controller({
  path: 'biodata',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class BiodataController {
  constructor(
    private readonly biodataService: BiodataService,
    private readonly pdfGenerationService: PdfGenerationService,
    private readonly aadharPdfGenerationService: AadharPdfGenerationService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly companyService: CompanyService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create biodata' })
  @ApiResponse({
    status: 201,
    description: 'Biodata created successfully',
    type: BiodataDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Biodata with this Aadhar number already exists',
  })
  create(@Body() createBiodataDto: CreateBiodataDto) {
    return this.biodataService.create(createBiodataDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all biodata records' })
  @ApiResponse({
    status: 200,
    description: 'Biodata records retrieved successfully',
  })
  findAll(@Query() query: QueryBiodataDto) {
    return this.biodataService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get biodata by ID' })
  @ApiResponse({
    status: 200,
    description: 'Biodata retrieved successfully',
    type: BiodataDto,
  })
  @ApiResponse({ status: 404, description: 'Biodata not found' })
  findOne(@Param('id') id: string) {
    return this.biodataService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update biodata' })
  @ApiResponse({
    status: 200,
    description: 'Biodata updated successfully',
    type: BiodataDto,
  })
  @ApiResponse({ status: 404, description: 'Biodata not found' })
  @ApiResponse({
    status: 409,
    description: 'Biodata with this Aadhar number already exists',
  })
  update(@Param('id') id: string, @Body() updateBiodataDto: UpdateBiodataDto) {
    return this.biodataService.update(id, updateBiodataDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete biodata' })
  @ApiResponse({ status: 204, description: 'Biodata deleted successfully' })
  @ApiResponse({ status: 404, description: 'Biodata not found' })
  remove(@Param('id') id: string) {
    return this.biodataService.remove(id);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Generate PDF for biodata' })
  @ApiResponse({ status: 200, description: 'PDF generated successfully' })
  @ApiResponse({ status: 404, description: 'Biodata not found' })
  async generatePdf(@Param('id') id: string, @Res() res: Response) {
    const biodata = await this.biodataService.findOne(id);
    const company = await this.companyService.findOne();
    const pdfBuffer = await this.pdfGenerationService.generateBiodataPdf(
      biodata,
      company ?? undefined,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="biodata-${biodata.employeeId || biodata.id}.pdf"`,
      'Content-Length': pdfBuffer.length.toString(),
    });

    res.send(pdfBuffer);
  }

  @Get(':id/aadhar-pdf')
  @ApiOperation({ summary: 'Generate Aadhar card PDF for biodata' })
  @ApiResponse({
    status: 200,
    description: 'Aadhar PDF generated successfully',
  })
  @ApiResponse({ status: 404, description: 'Biodata not found' })
  @ApiResponse({ status: 500, description: 'Aadhar PDF generation failed' })
  async generateAadharPdf(@Param('id') id: string, @Res() res: Response) {
    try {
      const biodata = await this.biodataService.findOne(id);

      const pdfBuffer = await this.aadharPdfGenerationService.generateAadharPdf(
        biodata.aadharCardFront || '',
        biodata.aadharCardBack || '',
        biodata.bankingDetails,
      );

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="aadhar-${biodata.employeeId || biodata.id}.pdf"`,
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
  @ApiOperation({ summary: 'Export all biodata records as CSV' })
  @ApiResponse({ status: 200, description: 'CSV file generated successfully' })
  async exportCsv(@Res() res: Response) {
    const csvData = await this.biodataService.exportToCsv();

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="biodata-export.csv"',
      'Content-Length': csvData.length.toString(),
    });

    res.send(csvData);
  }

  @Post(':id/upload-photo')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload photo for biodata' })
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
      'employee-system/biodata/photos',
      { width: 800, height: 500, crop: 'limit' },
    );

    // Update biodata with photo URL
    await this.biodataService.update(id, { photo: result.secure_url });

    return {
      success: true,
      photoUrl: result.secure_url,
      publicId: result.public_id,
    };
  }

  @Post(':id/upload-aadhar-front')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload Aadhar card front for biodata' })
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
      'employee-system/biodata/aadhar',
      { width: 800, height: 500, crop: 'limit' },
    );

    // Update biodata with Aadhar front URL
    await this.biodataService.update(id, {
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
  @ApiOperation({ summary: 'Upload Aadhar card back for biodata' })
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
      'employee-system/biodata/aadhar',
      { width: 800, height: 500, crop: 'limit' },
    );

    // Update biodata with Aadhar back URL
    await this.biodataService.update(id, {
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
  @ApiOperation({ summary: 'Upload banking details document for biodata' })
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
      'employee-system/biodata/banking',
      { width: 800, height: 600, crop: 'limit' },
    );

    // Update biodata with banking details URL
    await this.biodataService.update(id, {
      bankingDetails: result.secure_url,
    });

    return {
      success: true,
      bankingDetailsUrl: result.secure_url,
      publicId: result.public_id,
    };
  }
}
