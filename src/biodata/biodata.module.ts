import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BiodataService } from './biodata.service';
import { BiodataController } from './biodata.controller';
import { PdfGenerationService } from './pdf-generation.service';
import { AadharPdfGenerationService } from './aadhar-pdf-generation.service';
import { BiodataRepository } from './infrastructure/persistence/biodata.repository';
import { BiodataDocumentRepository } from './infrastructure/persistence/document/repositories/biodata.repository';
import {
  BiodataSchemaClass,
  BiodataSchema,
} from './infrastructure/persistence/document/entities/biodata.schema';
import { CloudinaryService } from '../files/infrastructure/uploader/cloudinary/cloudinary.service';
import { CompanyModule } from '../company/company.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BiodataSchemaClass.name, schema: BiodataSchema },
    ]),
    CompanyModule,
  ],
  controllers: [BiodataController],
  providers: [
    BiodataService,
    PdfGenerationService,
    AadharPdfGenerationService,
    CloudinaryService,
    {
      provide: BiodataRepository,
      useClass: BiodataDocumentRepository,
    },
  ],
  exports: [BiodataService],
})
export class BiodataModule {}
