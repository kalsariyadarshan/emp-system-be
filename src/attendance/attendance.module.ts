import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BiodataModule } from '../biodata/biodata.module';
import {
  BiodataSchema,
  BiodataSchemaClass,
} from '../biodata/infrastructure/persistence/document/entities/biodata.schema';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import {
  AttendanceSchema,
  AttendanceSchemaClass,
} from './infrastructure/persistence/document/entities/attendance.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AttendanceSchemaClass.name, schema: AttendanceSchema },
      { name: BiodataSchemaClass.name, schema: BiodataSchema },
    ]),
    BiodataModule,
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
