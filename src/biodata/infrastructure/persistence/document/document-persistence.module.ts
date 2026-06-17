import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BiodataSchemaClass, BiodataSchema } from './entities/biodata.schema';
import { BiodataDocumentRepository } from './repositories/biodata.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BiodataSchemaClass.name, schema: BiodataSchema },
    ]),
  ],
  providers: [BiodataDocumentRepository],
  exports: [BiodataDocumentRepository],
})
export class DocumentPersistenceModule {}
