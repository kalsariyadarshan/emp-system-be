import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { CompanyRepository } from './infrastructure/persistence/company.repository';
import { CompanyDocumentRepository } from './infrastructure/persistence/document/repositories/company.repository';
import {
  CompanySchemaClass,
  CompanySchema,
} from './infrastructure/persistence/document/entities/company.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CompanySchemaClass.name, schema: CompanySchema },
    ]),
  ],
  controllers: [CompanyController],
  providers: [
    CompanyService,
    {
      provide: CompanyRepository,
      useClass: CompanyDocumentRepository,
    },
  ],
  exports: [CompanyService],
})
export class CompanyModule {}
