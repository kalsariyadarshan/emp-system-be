import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GstBillingClientCompanyService } from './gst-billing-client-company.service';
import { GstBillingClientCompanyController } from './gst-billing-client-company.controller';
import { GstBillingClientCompanyRepository } from './infrastructure/persistence/gst-billing-client-company.repository';
import { GstBillingClientCompanyDocumentRepository } from './infrastructure/persistence/document/repositories/gst-billing-client-company.repository';
import {
  GstBillingClientCompanySchemaClass,
  GstBillingClientCompanySchema,
} from './infrastructure/persistence/document/entities/gst-billing-client-company.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: GstBillingClientCompanySchemaClass.name,
        schema: GstBillingClientCompanySchema,
      },
    ]),
  ],
  controllers: [GstBillingClientCompanyController],
  providers: [
    GstBillingClientCompanyService,
    {
      provide: GstBillingClientCompanyRepository,
      useClass: GstBillingClientCompanyDocumentRepository,
    },
  ],
  exports: [GstBillingClientCompanyService],
})
export class GstBillingClientCompanyModule {}
