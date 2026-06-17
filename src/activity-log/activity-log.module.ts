import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivityLogController } from './activity-log.controller';
import { ActivityLogService } from './activity-log.service';
import {
  ActivityLogSchema,
  ActivityLogSchemaClass,
} from './infrastructure/persistence/document/entities/activity-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ActivityLogSchemaClass.name,
        schema: ActivityLogSchema,
      },
    ]),
  ],
  controllers: [ActivityLogController],
  providers: [ActivityLogService],
  exports: [ActivityLogService],
})
export class ActivityLogModule {}
