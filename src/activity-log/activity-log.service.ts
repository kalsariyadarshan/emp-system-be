import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ActivityLog } from './domain/activity-log';
import {
  ActivityLogSchemaClass,
  ActivityLogSchemaDocument,
} from './infrastructure/persistence/document/entities/activity-log.schema';
import { ActivityLogMapper } from './infrastructure/persistence/document/mappers/activity-log.mapper';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectModel(ActivityLogSchemaClass.name)
    private readonly activityLogModel: Model<ActivityLogSchemaDocument>,
  ) {}

  async create(
    data: Omit<ActivityLog, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ActivityLog> {
    const created = new this.activityLogModel(data);
    const result = await created.save();
    return ActivityLogMapper.toDomain(result);
  }

  async findAll(
    query: QueryActivityLogDto,
  ): Promise<{ data: ActivityLog[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      search,
      clientCompanyId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const filter: Record<string, any> = {};

    if (clientCompanyId && clientCompanyId !== 'all') {
      filter.clientCompanyId = clientCompanyId;
    }

    if (search) {
      filter.$or = [
        { userName: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
        { action: { $regex: search, $options: 'i' } },
        { 'details.employeeName': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const sort: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };

    const [records, total] = await Promise.all([
      this.activityLogModel
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.activityLogModel.countDocuments(filter).exec(),
    ]);

    return {
      data: records.map((record) => ActivityLogMapper.toDomain(record)),
      total,
    };
  }

  async removeByDate(
    month: number,
    year: number,
  ): Promise<{ deletedCount: number }> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const result = await this.activityLogModel.deleteMany({
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    });

    return { deletedCount: result.deletedCount };
  }
}
