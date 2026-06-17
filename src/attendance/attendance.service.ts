import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BiodataService } from '../biodata/biodata.service';
import {
  BiodataSchemaClass,
  BiodataSchemaDocument,
} from '../biodata/infrastructure/persistence/document/entities/biodata.schema';
import { Attendance } from './domain/attendance';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { QueryAttendanceDto } from './dto/query-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import {
  AttendanceSchemaClass,
  AttendanceSchemaDocument,
} from './infrastructure/persistence/document/entities/attendance.schema';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectModel(AttendanceSchemaClass.name)
    private readonly attendanceModel: Model<AttendanceSchemaDocument>,
    @InjectModel(BiodataSchemaClass.name)
    private readonly biodataModel: Model<BiodataSchemaDocument>,
    private readonly biodataService: BiodataService,
  ) {}

  async create(createAttendanceDto: CreateAttendanceDto): Promise<Attendance> {
    const attendance = new this.attendanceModel(createAttendanceDto);
    return this.toDomain(await attendance.save());
  }

  async findAll(
    query: QueryAttendanceDto,
  ): Promise<{ data: Attendance[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      biodataId,
      month,
      year,
      area,
      clientCompanyId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const filter: Record<string, unknown> = {};
    if (biodataId) filter.biodataId = biodataId;
    if (month) filter.month = month;
    if (year) filter.year = year;
    if (clientCompanyId) filter['groups.clientCompanyId'] = clientCompanyId;

    if (area) {
      const biodataWithArea = await this.biodataModel
        .find({ area: { $regex: area, $options: 'i' } })
        .select('_id')
        .exec();
      filter.biodataId = { $in: biodataWithArea.map((b) => b._id.toString()) };
    }

    const sort: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      this.attendanceModel
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.attendanceModel.countDocuments(filter).exec(),
    ]);

    const data = await Promise.all(
      records.map(async (record) => this.withBiodata(this.toDomain(record))),
    );

    return { data, total };
  }

  async findOne(id: string): Promise<Attendance> {
    const attendance = await this.attendanceModel.findById(id).exec();
    if (!attendance) {
      throw new NotFoundException(`Attendance with ID ${id} not found`);
    }
    return this.withBiodata(this.toDomain(attendance));
  }

  async update(
    id: string,
    updateAttendanceDto: UpdateAttendanceDto,
  ): Promise<Attendance> {
    const attendance = await this.attendanceModel
      .findByIdAndUpdate(id, updateAttendanceDto, { new: true })
      .exec();
    if (!attendance) {
      throw new NotFoundException(`Attendance with ID ${id} not found`);
    }
    return this.toDomain(attendance);
  }

  async remove(id: string): Promise<void> {
    const attendance = await this.attendanceModel.findById(id).exec();
    if (!attendance) {
      throw new NotFoundException(`Attendance with ID ${id} not found`);
    }
    await this.attendanceModel.findByIdAndDelete(id).exec();
  }

  private async withBiodata(attendance: Attendance): Promise<Attendance> {
    try {
      const biodata = await this.biodataService.findOne(attendance.biodataId);
      return { ...attendance, biodata, area: biodata?.area };
    } catch {
      return attendance;
    }
  }

  private toDomain(attendance: AttendanceSchemaDocument): Attendance {
    return {
      id: attendance._id.toString(),
      biodataId: attendance.biodataId,
      month: attendance.month,
      year: attendance.year,
      groups: attendance.groups.map((group) => ({
        clientCompanyId: group.clientCompanyId,
        designation: group.designation,
        designationAmount: group.designationAmount,
        days: group.days,
        extraDuties: group.extraDuties || 0,
        daysPresent: group.daysPresent || [],
        nightDaysPresent: group.nightDaysPresent || [],
        extraDutiesDays: group.extraDutiesDays || [],
        nightExtraDutiesDays: group.nightExtraDutiesDays || [],
      })),
      totalDays: attendance.totalDays || 0,
      totalExtraDuties: attendance.totalExtraDuties || 0,
      createdAt: attendance.createdAt,
      updatedAt: attendance.updatedAt,
    };
  }
}
