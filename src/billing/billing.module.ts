import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { BillingRepository } from './infrastructure/persistence/billing.repository';
import { BillingDocumentRepository } from './infrastructure/persistence/document/repositories/billing.repository';
import {
  BillingSchema,
  BillingSchemaClass,
} from './infrastructure/persistence/document/entities/billing.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: BillingSchemaClass.name,
        schema: BillingSchema,
      },
    ]),
  ],
  controllers: [BillingController],
  providers: [
    BillingService,
    {
      provide: BillingRepository,
      useClass: BillingDocumentRepository,
    },
  ],
  exports: [BillingService],
})
export class BillingModule {}
