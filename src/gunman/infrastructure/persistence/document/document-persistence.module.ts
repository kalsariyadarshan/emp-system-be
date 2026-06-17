import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GunmanSchemaClass, GunmanSchema } from './entities/gunman.schema';
import { GunmanDocumentRepository } from './repositories/gunman.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GunmanSchemaClass.name, schema: GunmanSchema },
    ]),
  ],
  providers: [GunmanDocumentRepository],
  exports: [GunmanDocumentRepository],
})
export class DocumentPersistenceModule {}
