import {
  // common
  Module,
} from '@nestjs/common';

import { DocumentFilePersistenceModule } from './infrastructure/persistence/document/document-persistence.module';
import { FilesService } from './files.service';
import fileConfig from './config/file.config';
import { FileConfig, FileDriver } from './config/file-config.type';
import { FilesLocalModule } from './infrastructure/uploader/local/files.module';
import { FilesS3Module } from './infrastructure/uploader/s3/files.module';
import { FilesS3PresignedModule } from './infrastructure/uploader/s3-presigned/files.module';
import { CloudinaryService } from './infrastructure/uploader/cloudinary/cloudinary.service';
import { CloudinaryController } from './cloudinary.controller';

const infrastructurePersistenceModule = DocumentFilePersistenceModule;

const infrastructureUploaderModule =
  (fileConfig() as FileConfig).driver === FileDriver.LOCAL
    ? FilesLocalModule
    : (fileConfig() as FileConfig).driver === FileDriver.S3
      ? FilesS3Module
      : (fileConfig() as FileConfig).driver === FileDriver.S3_PRESIGNED
        ? FilesS3PresignedModule
        : null; // Cloudinary doesn't need a separate module

@Module({
  imports: [
    // import modules, etc.
    infrastructurePersistenceModule,
    ...(infrastructureUploaderModule ? [infrastructureUploaderModule] : []),
  ],
  controllers: [CloudinaryController],
  providers: [FilesService, CloudinaryService],
  exports: [FilesService, infrastructurePersistenceModule, CloudinaryService],
})
export class FilesModule {}
