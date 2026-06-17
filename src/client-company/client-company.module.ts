import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientCompanyService } from './client-company.service';
import { ClientCompanyController } from './client-company.controller';
import { ClientCompanyRepository } from './infrastructure/persistence/client-company.repository';
import { ClientCompanyDocumentRepository } from './infrastructure/persistence/document/repositories/client-company.repository';
import {
  ClientCompanySchemaClass,
  ClientCompanySchema,
} from './infrastructure/persistence/document/entities/client-company.schema';
import { BiodataModule } from '../biodata/biodata.module';
import { GunmanModule } from '../gunman/gunman.module';

import { ActivityLogModule } from '../activity-log/activity-log.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ClientCompanySchemaClass.name, schema: ClientCompanySchema },
    ]),
    BiodataModule,
    GunmanModule,
    ActivityLogModule,
  ],
  controllers: [ClientCompanyController],
  providers: [
    ClientCompanyService,
    {
      provide: ClientCompanyRepository,
      useClass: ClientCompanyDocumentRepository,
    },
  ],
  exports: [ClientCompanyService],
})
export class ClientCompanyModule {}
