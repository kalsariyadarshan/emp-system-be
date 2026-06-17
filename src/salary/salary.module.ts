import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SalaryService } from './salary.service';
import { SalaryController } from './salary.controller';
import { SalaryRepository } from './infrastructure/persistence/salary.repository';
import { SalaryDocumentRepository } from './infrastructure/persistence/document/repositories/salary.repository';
import {
  SalarySchemaClass,
  SalarySchema,
} from './infrastructure/persistence/document/entities/salary.schema';
import {
  BiodataSchemaClass,
  BiodataSchema,
} from '../biodata/infrastructure/persistence/document/entities/biodata.schema';
import { BiodataModule } from '../biodata/biodata.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SalarySchemaClass.name, schema: SalarySchema },
      { name: BiodataSchemaClass.name, schema: BiodataSchema },
    ]),
    BiodataModule,
  ],
  controllers: [SalaryController],
  providers: [
    SalaryService,
    {
      provide: SalaryRepository,
      useClass: SalaryDocumentRepository,
    },
  ],
  exports: [SalaryService],
})
export class SalaryModule {}
