import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GunmanService } from './gunman.service';
import { GunmanController } from './gunman.controller';
import { PdfGenerationService } from './pdf-generation.service';
import { AadharPdfGenerationService } from './aadhar-pdf-generation.service';
import { GunmanRepository } from './infrastructure/persistence/gunman.repository';
import { GunmanDocumentRepository } from './infrastructure/persistence/document/repositories/gunman.repository';
import {
  GunmanSchemaClass,
  GunmanSchema,
} from './infrastructure/persistence/document/entities/gunman.schema';
import { CloudinaryService } from '../files/infrastructure/uploader/cloudinary/cloudinary.service';
import { CompanyModule } from '../company/company.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GunmanSchemaClass.name, schema: GunmanSchema },
    ]),
    CompanyModule,
  ],
  controllers: [GunmanController],
  providers: [
    GunmanService,
    PdfGenerationService,
    AadharPdfGenerationService,
    CloudinaryService,
    {
      provide: GunmanRepository,
      useClass: GunmanDocumentRepository,
    },
  ],
  exports: [GunmanService],
})
export class GunmanModule {}
