import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CollectionController } from './collection.controller';
import { CollectionService } from './collection.service';
import { CollectionRepository } from './infrastructure/persistence/collection.repository';
import { CollectionDocumentRepository } from './infrastructure/persistence/document/repositories/collection.repository';
import {
  CollectionSchema,
  CollectionSchemaClass,
} from './infrastructure/persistence/document/entities/collection.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: CollectionSchemaClass.name,
        schema: CollectionSchema,
      },
    ]),
  ],
  controllers: [CollectionController],
  providers: [
    CollectionService,
    {
      provide: CollectionRepository,
      useClass: CollectionDocumentRepository,
    },
  ],
  exports: [CollectionService],
})
export class CollectionModule {}
