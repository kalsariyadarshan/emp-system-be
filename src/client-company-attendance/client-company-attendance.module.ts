import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BiodataModule } from '../biodata/biodata.module';
import { ActivityLogModule } from '../activity-log/activity-log.module';
import { GunmanModule } from '../gunman/gunman.module';
import {
  BiodataSchema,
  BiodataSchemaClass,
} from '../biodata/infrastructure/persistence/document/entities/biodata.schema';
import {
  GunmanSchema,
  GunmanSchemaClass,
} from '../gunman/infrastructure/persistence/document/entities/gunman.schema';
import { ClientCompanyAttendanceController } from './client-company-attendance.controller';
import { ClientCompanyAttendanceService } from './client-company-attendance.service';
import {
  ClientCompanyAttendanceSchema,
  ClientCompanyAttendanceSchemaClass,
} from './infrastructure/persistence/document/entities/client-company-attendance.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ClientCompanyAttendanceSchemaClass.name,
        schema: ClientCompanyAttendanceSchema,
      },
      { name: BiodataSchemaClass.name, schema: BiodataSchema },
      { name: GunmanSchemaClass.name, schema: GunmanSchema },
    ]),
    BiodataModule,
    GunmanModule,
    ActivityLogModule,
  ],
  controllers: [ClientCompanyAttendanceController],
  providers: [ClientCompanyAttendanceService],
  exports: [ClientCompanyAttendanceService],
})
export class ClientCompanyAttendanceModule {}
