import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BiodataService } from '../biodata/biodata.service';
import { GunmanService } from '../gunman/gunman.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import {
  BiodataSchemaClass,
  BiodataSchemaDocument,
} from '../biodata/infrastructure/persistence/document/entities/biodata.schema';
import {
  GunmanSchemaClass,
  GunmanSchemaDocument,
} from '../gunman/infrastructure/persistence/document/entities/gunman.schema';
import { ClientCompanyAttendance } from './domain/client-company-attendance';
import { BulkDailyAttendanceDto } from './dto/bulk-daily-attendance.dto';
import { BulkMonthlyAttendanceDto } from './dto/bulk-monthly-attendance.dto';
import { CreateClientCompanyAttendanceDto } from './dto/create-client-company-attendance.dto';
import { QueryBulkDailyAttendanceDto } from './dto/query-bulk-daily-attendance.dto';
import { QueryBulkMonthlyAttendanceDto } from './dto/query-bulk-monthly-attendance.dto';
import { QueryClientCompanyAttendanceDto } from './dto/query-client-company-attendance.dto';
import { UpdateClientCompanyAttendanceDto } from './dto/update-client-company-attendance.dto';
import {
  ClientCompanyAttendanceSchemaClass,
  ClientCompanyAttendanceSchemaDocument,
} from './infrastructure/persistence/document/entities/client-company-attendance.schema';

@Injectable()
export class ClientCompanyAttendanceService {
  private static readonly MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  constructor(
    @InjectModel(ClientCompanyAttendanceSchemaClass.name)
    private readonly attendanceModel: Model<ClientCompanyAttendanceSchemaDocument>,
    @InjectModel(BiodataSchemaClass.name)
    private readonly biodataModel: Model<BiodataSchemaDocument>,
    @InjectModel(GunmanSchemaClass.name)
    private readonly gunmanModel: Model<GunmanSchemaDocument>,
    private readonly biodataService: BiodataService,
    private readonly gunmanService: GunmanService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(
    createDto: CreateClientCompanyAttendanceDto,
    user: any,
  ): Promise<ClientCompanyAttendance> {
    const normalized = this.normalizePayload(createDto);
    const attendance = new this.attendanceModel(normalized);
    const result = await attendance.save();

    const biodata = await this.biodataModel
      .findById(createDto.biodataId)
      .exec();

    const group = createDto.groups?.[0];
    const addedFields: any = {};
    if (group) {
      const fields = [
        'days',
        'nightDays',
        'extraDuties',
        'nightExtraDuties',
        'daysPresent',
        'nightDaysPresent',
        'extraDutiesDays',
        'nightExtraDutiesDays',
      ];

      fields.forEach((field) => {
        const val = group[field];
        if (val !== undefined && val !== null) {
          if (Array.isArray(val)) {
            if (val.length > 0)
              addedFields[field] = `Added: [${val.join(', ')}]`;
          } else if (val !== 0) {
            addedFields[field] = `Added: ${val}`;
          }
        }
      });
    }

    await this.activityLogService.create({
      userId: user.id,
      userName:
        [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
      userEmail: user.email,
      action: 'Attendance Record Created',
      clientCompanyId: createDto.groups?.[0]?.clientCompanyId,
      details: JSON.stringify({
        month: createDto.month,
        year: createDto.year,
        changes: Object.keys(addedFields).length > 0 ? addedFields : undefined,
        employee: biodata ? JSON.parse(JSON.stringify(biodata)) : null,
      }),
    });

    return this.toDomain(result);
  }

  async findAll(
    query: QueryClientCompanyAttendanceDto,
  ): Promise<{ data: ClientCompanyAttendance[]; total: number }> {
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

  async findOne(id: string): Promise<ClientCompanyAttendance> {
    const attendance = await this.attendanceModel.findById(id).exec();
    if (!attendance) {
      throw new NotFoundException(
        `Client company attendance with ID ${id} not found`,
      );
    }
    return this.withBiodata(this.toDomain(attendance));
  }

  async update(
    id: string,
    updateDto: UpdateClientCompanyAttendanceDto,
    user: any,
  ): Promise<ClientCompanyAttendance> {
    const originalRecord = await this.attendanceModel.findById(id).exec();
    if (!originalRecord) {
      throw new NotFoundException(
        `Client company attendance with ID ${id} not found`,
      );
    }

    const normalized = this.normalizePayload(updateDto);
    const attendance = await this.attendanceModel
      .findByIdAndUpdate(id, normalized, { new: true })
      .exec();

    if (!attendance) {
      throw new NotFoundException(
        `Client company attendance with ID ${id} not found`,
      );
    }

    // Diff Logic: Compare old and new values
    const changes: any = {};
    const oldGroup = originalRecord.groups?.[0];
    const newGroup = attendance.groups?.[0];

    if (oldGroup && newGroup) {
      const fields = [
        'days',
        'nightDays',
        'extraDuties',
        'nightExtraDuties',
        'daysPresent',
        'nightDaysPresent',
        'extraDutiesDays',
        'nightExtraDutiesDays',
      ];

      fields.forEach((field) => {
        const oldVal = oldGroup[field];
        const newVal = newGroup[field];

        // Deep comparison for arrays, simple comparison for numbers
        if (Array.isArray(oldVal) || Array.isArray(newVal)) {
          if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
            changes[field] =
              `${JSON.stringify(oldVal)} → ${JSON.stringify(newVal)}`;
          }
        } else if (oldVal !== newVal) {
          changes[field] = `${oldVal ?? 0} → ${newVal ?? 0}`;
        }
      });
    }

    const biodata = updateDto.biodataId
      ? await this.biodataModel.findById(updateDto.biodataId).exec()
      : await this.biodataModel.findById(attendance.biodataId).exec();

    await this.activityLogService.create({
      userId: user.id,
      userName:
        [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
      userEmail: user.email,
      action: 'Attendance Record Updated',
      clientCompanyId: updateDto.groups?.[0]?.clientCompanyId,
      details: JSON.stringify({
        month: attendance.month,
        year: attendance.year,
        changes: Object.keys(changes).length > 0 ? changes : 'No value changes',
        employee: biodata ? JSON.parse(JSON.stringify(biodata)) : null,
      }),
    });

    return this.toDomain(attendance);
  }

  async remove(id: string, user: any): Promise<void> {
    const attendance = await this.attendanceModel.findById(id).exec();
    if (!attendance) {
      throw new NotFoundException(
        `Client company attendance with ID ${id} not found`,
      );
    }
    await this.attendanceModel.findByIdAndDelete(id).exec();

    const biodata = await this.biodataModel
      .findById(attendance.biodataId)
      .exec();

    await this.activityLogService.create({
      userId: user.id,
      userName:
        [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
      userEmail: user.email,
      action: 'Attendance Record Deleted',
      clientCompanyId: attendance.groups?.[0]?.clientCompanyId,
      details: JSON.stringify({
        attendanceId: id,
        month: attendance.month,
        year: attendance.year,
        employee: biodata ? JSON.parse(JSON.stringify(biodata)) : null,
      }),
    });
  }

  async saveBulkDaily(payload: BulkDailyAttendanceDto, user: any) {
    const clientCompanyId = String(payload.clientCompanyId || '').trim();
    if (!clientCompanyId) {
      throw new BadRequestException('clientCompanyId is required');
    }

    const attendanceSet = new Set(
      this.normalizeIds(payload.attendanceEmployeeIds),
    );
    const nightAttendanceSet = new Set(
      this.normalizeIds(payload.nightAttendanceEmployeeIds),
    );
    const extraDutySet = new Set(
      this.normalizeIds(payload.extraDutyEmployeeIds),
    );
    const nightExtraDutySet = new Set(
      this.normalizeIds(payload.nightExtraDutyEmployeeIds),
    );
    const selectedIds = new Set<string>([
      ...attendanceSet,
      ...nightAttendanceSet,
      ...extraDutySet,
      ...nightExtraDutySet,
    ]);
    const { month, year, day } = this.parseDateParts(payload.date);

    const existingRecords = await this.attendanceModel
      .find({
        month,
        year,
        'groups.clientCompanyId': clientCompanyId,
      })
      .exec();

    const existingByBiodataId = new Map(
      existingRecords.map((record) => [String(record.biodataId), record]),
    );
    const candidateBiodataIds = new Set<string>([
      ...Array.from(existingByBiodataId.keys()),
      ...Array.from(selectedIds),
    ]);
    const designationCache = new Map<string, string>();
    await this.prefillDesignationCache(
      Array.from(candidateBiodataIds),
      designationCache,
    );

    const operations: Promise<any>[] = [];

    for (const biodataId of candidateBiodataIds) {
      const shouldAttend = attendanceSet.has(biodataId);
      const shouldNightAttend = nightAttendanceSet.has(biodataId);
      const shouldExtraDuty = extraDutySet.has(biodataId);
      const shouldNightExtraDuty = nightExtraDutySet.has(biodataId);
      const existing = existingByBiodataId.get(biodataId);
      const designation = await this.resolveEmployeeDesignation(
        biodataId,
        designationCache,
      );

      if (
        !existing &&
        !shouldAttend &&
        !shouldNightAttend &&
        !shouldExtraDuty &&
        !shouldNightExtraDuty
      ) {
        continue;
      }

      if (!existing) {
        const daysPresent = shouldAttend ? [day] : [];
        const nightDaysPresent = shouldNightAttend ? [day] : [];
        const extraDutiesDays = shouldExtraDuty ? [day] : [];
        const nightExtraDutiesDays = shouldNightExtraDuty ? [day] : [];
        const newDoc = new this.attendanceModel({
          biodataId,
          month,
          year,
          groups: [
            {
              clientCompanyId,
              designation,
              designationAmount: '0',
              days: daysPresent.length,
              nightDays: nightDaysPresent.length,
              extraDuties: extraDutiesDays.length,
              nightExtraDuties: nightExtraDutiesDays.length,
              daysPresent,
              nightDaysPresent,
              extraDutiesDays,
              nightExtraDutiesDays,
            },
          ],
          totalDays: daysPresent.length + nightDaysPresent.length,
          totalExtraDuties:
            extraDutiesDays.length + nightExtraDutiesDays.length,
        });
        operations.push(newDoc.save());
        continue;
      }

      const groups = existing.groups.map((group: any) =>
        group.toObject ? group.toObject() : { ...group },
      );
      const targetGroupIndex = groups.findIndex(
        (group) => String(group.clientCompanyId) === clientCompanyId,
      );

      if (targetGroupIndex === -1) {
        if (
          !shouldAttend &&
          !shouldNightAttend &&
          !shouldExtraDuty &&
          !shouldNightExtraDuty
        ) {
          continue;
        }
        groups.push({
          clientCompanyId,
          designation,
          designationAmount: '0',
          days: shouldAttend ? 1 : 0,
          nightDays: shouldNightAttend ? 1 : 0,
          extraDuties: shouldExtraDuty ? 1 : 0,
          nightExtraDuties: shouldNightExtraDuty ? 1 : 0,
          daysPresent: shouldAttend ? [day] : [],
          nightDaysPresent: shouldNightAttend ? [day] : [],
          extraDutiesDays: shouldExtraDuty ? [day] : [],
          nightExtraDutiesDays: shouldNightExtraDuty ? [day] : [],
        });
      } else {
        const currentGroup = groups[targetGroupIndex] as {
          clientCompanyId: string;
          designation?: string;
          designationAmount?: string;
          days?: number;
          nightDays?: number;
          extraDuties?: number;
          nightExtraDuties?: number;
          daysPresent?: number[];
          nightDaysPresent?: number[];
          extraDutiesDays?: number[];
          nightExtraDutiesDays?: number[];
        };

        const daysPresent = this.toggleDaySelection(
          currentGroup.daysPresent || [],
          day,
          shouldAttend,
        );
        const nightDaysPresent = this.toggleDaySelection(
          currentGroup.nightDaysPresent || [],
          day,
          shouldNightAttend,
        );
        const extraDutiesDays = this.toggleDaySelection(
          currentGroup.extraDutiesDays || [],
          day,
          shouldExtraDuty,
        );
        const nightExtraDutiesDays = this.toggleDaySelection(
          currentGroup.nightExtraDutiesDays || [],
          day,
          shouldNightExtraDuty,
        );

        groups[targetGroupIndex] = {
          ...currentGroup,
          designation:
            currentGroup.designation &&
            String(currentGroup.designation).trim() &&
            String(currentGroup.designation).trim().toLowerCase() !== 'employee'
              ? currentGroup.designation
              : designation,
          days: daysPresent.length,
          nightDays: nightDaysPresent.length,
          extraDuties: extraDutiesDays.length,
          nightExtraDuties: nightExtraDutiesDays.length,
          daysPresent,
          nightDaysPresent,
          extraDutiesDays,
          nightExtraDutiesDays,
        };
      }

      const totalDays = groups.reduce(
        (sum, group) =>
          sum + Number(group.days || 0) + Number(group.nightDays || 0),
        0,
      );
      const totalExtraDuties = groups.reduce(
        (sum, group) =>
          sum +
          Number(group.extraDuties || 0) +
          Number(group.nightExtraDuties || 0),
        0,
      );

      operations.push(
        this.attendanceModel
          .findByIdAndUpdate(existing._id, {
            groups,
            totalDays,
            totalExtraDuties,
          })
          .exec(),
      );
    }

    await Promise.all(operations);

    const detailedLogs: any = { added: [], updated: [], removed: [] };
    const biodataMap = new Map();
    const biodataDetails = await this.biodataModel
      .find({ _id: { $in: Array.from(candidateBiodataIds) } })
      .exec();
    biodataDetails.forEach((b) => biodataMap.set(String(b._id), b));

    for (const biodataId of candidateBiodataIds) {
      const existing = existingByBiodataId.get(biodataId);
      const biodata = biodataMap.get(biodataId);
      const name = biodata
        ? biodata.name || `${biodata.firstName} ${biodata.lastName}`
        : 'Unknown';
      const photo = biodata?.photo;

      const shouldAttend = attendanceSet.has(biodataId);
      const shouldNightAttend = nightAttendanceSet.has(biodataId);
      const shouldExtraDuty = extraDutySet.has(biodataId);
      const shouldNightExtraDuty = nightExtraDutySet.has(biodataId);

      const beforeGroup = existing?.groups.find(
        (g) => String(g.clientCompanyId) === clientCompanyId,
      );
      const before = beforeGroup
        ? {
            daysPresent: beforeGroup.daysPresent || [],
            nightDaysPresent: (beforeGroup as any).nightDaysPresent || [],
            extraDutiesDays: beforeGroup.extraDutiesDays || [],
            nightExtraDutiesDays:
              (beforeGroup as any).nightExtraDutiesDays || [],
          }
        : null;

      const after = {
        daysPresent: this.toggleDaySelection(
          before?.daysPresent || [],
          day,
          shouldAttend,
        ),
        nightDaysPresent: this.toggleDaySelection(
          before?.nightDaysPresent || [],
          day,
          shouldNightAttend,
        ),
        extraDutiesDays: this.toggleDaySelection(
          before?.extraDutiesDays || [],
          day,
          shouldExtraDuty,
        ),
        nightExtraDutiesDays: this.toggleDaySelection(
          before?.nightExtraDutiesDays || [],
          day,
          shouldNightExtraDuty,
        ),
      };

      if (!existing) {
        if (
          after.daysPresent.length ||
          after.nightDaysPresent.length ||
          after.extraDutiesDays.length ||
          after.nightExtraDutiesDays.length
        ) {
          detailedLogs.added.push({ biodataId, name, photo, after });
        }
      } else {
        const hasChanges = JSON.stringify(before) !== JSON.stringify(after);
        if (hasChanges) {
          detailedLogs.updated.push({ biodataId, name, photo, before, after });
        }
      }
    }

    await this.activityLogService.create({
      userId: user.id,
      userName:
        [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
      userEmail: user.email,
      action: 'Bulk Daily Attendance Saved',
      clientCompanyId,
      details: JSON.stringify({
        date: payload.date,
        summary: {
          added: detailedLogs.added.length,
          updated: detailedLogs.updated.length,
          removed: detailedLogs.removed.length,
        },
        logs: detailedLogs,
      }),
    });

    return this.getBulkDaily({
      clientCompanyId,
      date: payload.date,
    });
  }

  async getBulkDaily(query: QueryBulkDailyAttendanceDto) {
    const clientCompanyId = String(query.clientCompanyId || '').trim();
    if (!clientCompanyId) {
      throw new BadRequestException('clientCompanyId is required');
    }
    const { month, year, day } = this.parseDateParts(query.date);

    const records = await this.attendanceModel
      .find({
        month,
        year,
        'groups.clientCompanyId': clientCompanyId,
      })
      .exec();

    const attendanceEmployeeIds = new Set<string>();
    const nightAttendanceEmployeeIds = new Set<string>();
    const extraDutyEmployeeIds = new Set<string>();
    const nightExtraDutyEmployeeIds = new Set<string>();

    records.forEach((record) => {
      const group = record.groups.find(
        (entry) => String(entry.clientCompanyId) === clientCompanyId,
      );
      if (!group) return;

      const daysPresent = Array.isArray(group.daysPresent)
        ? group.daysPresent
        : [];
      const nightDaysPresent = Array.isArray((group as any).nightDaysPresent)
        ? (group as any).nightDaysPresent
        : [];
      const extraDutiesDays = Array.isArray(group.extraDutiesDays)
        ? group.extraDutiesDays
        : [];
      const nightExtraDutiesDays = Array.isArray(
        (group as any).nightExtraDutiesDays,
      )
        ? (group as any).nightExtraDutiesDays
        : [];

      if (daysPresent.includes(day)) {
        attendanceEmployeeIds.add(String(record.biodataId));
      }
      if (nightDaysPresent.includes(day)) {
        nightAttendanceEmployeeIds.add(String(record.biodataId));
      }
      if (extraDutiesDays.includes(day)) {
        extraDutyEmployeeIds.add(String(record.biodataId));
      }
      if (nightExtraDutiesDays.includes(day)) {
        nightExtraDutyEmployeeIds.add(String(record.biodataId));
      }
    });

    return {
      clientCompanyId,
      date: query.date,
      month,
      year,
      day,
      attendanceEmployeeIds: Array.from(attendanceEmployeeIds),
      nightAttendanceEmployeeIds: Array.from(nightAttendanceEmployeeIds),
      extraDutyEmployeeIds: Array.from(extraDutyEmployeeIds),
      nightExtraDutyEmployeeIds: Array.from(nightExtraDutyEmployeeIds),
    };
  }

  async saveBulkMonthly(payload: BulkMonthlyAttendanceDto, user: any) {
    const clientCompanyId = String(payload.clientCompanyId || '').trim();
    if (!clientCompanyId) {
      throw new BadRequestException('clientCompanyId is required');
    }
    const month = this.normalizeMonth(payload.month);
    const year = this.normalizeYear(payload.year);
    const inputs = Array.isArray(payload.employees) ? payload.employees : [];
    const normalizedInputs = new Map<
      string,
      {
        days: number;
        nightDays: number;
        extraDuties: number;
        nightExtraDuties: number;
      }
    >();
    const designationCache = new Map<string, string>();

    for (const input of inputs) {
      const employeeId = String(input?.employeeId || '').trim();
      if (!employeeId) continue;
      normalizedInputs.set(employeeId, {
        days: this.clampMonthValue(input.days),
        nightDays: this.clampMonthValue(input.nightDays),
        extraDuties: this.clampMonthValue(input.extraDuties),
        nightExtraDuties: this.clampMonthValue(input.nightExtraDuties),
      });
    }

    const existingRecords = await this.attendanceModel
      .find({
        month,
        year,
        'groups.clientCompanyId': clientCompanyId,
      })
      .exec();
    const existingByBiodataId = new Map(
      existingRecords.map((record) => [String(record.biodataId), record]),
    );
    const candidateEmployeeIds = new Set<string>([
      ...Array.from(existingByBiodataId.keys()),
      ...Array.from(normalizedInputs.keys()),
    ]);
    await this.prefillDesignationCache(
      Array.from(candidateEmployeeIds),
      designationCache,
    );

    const operations: Promise<any>[] = [];

    for (const employeeId of candidateEmployeeIds) {
      const existing = existingByBiodataId.get(employeeId);
      const input = normalizedInputs.get(employeeId) || {
        days: 0,
        nightDays: 0,
        extraDuties: 0,
        nightExtraDuties: 0,
      };
      const shouldKeep =
        input.days > 0 ||
        input.nightDays > 0 ||
        input.extraDuties > 0 ||
        input.nightExtraDuties > 0;

      if (!existing && !shouldKeep) continue;

      const designation = await this.resolveEmployeeDesignation(
        employeeId,
        designationCache,
      );

      if (!existing) {
        const newDoc = new this.attendanceModel({
          biodataId: employeeId,
          month,
          year,
          groups: [
            {
              clientCompanyId,
              designation,
              designationAmount: '0',
              days: input.days,
              nightDays: input.nightDays,
              extraDuties: input.extraDuties,
              nightExtraDuties: input.nightExtraDuties,
              daysPresent: [],
              nightDaysPresent: [],
              extraDutiesDays: [],
              nightExtraDutiesDays: [],
            },
          ],
          totalDays: input.days + input.nightDays,
          totalExtraDuties: input.extraDuties + input.nightExtraDuties,
        });
        operations.push(newDoc.save());
        continue;
      }

      const groups = existing.groups.map((group: any) =>
        group.toObject ? group.toObject() : { ...group },
      );
      const targetGroupIndex = groups.findIndex(
        (group) => String(group.clientCompanyId) === clientCompanyId,
      );

      if (!shouldKeep) {
        if (targetGroupIndex >= 0) {
          groups.splice(targetGroupIndex, 1);
        }
      } else if (targetGroupIndex === -1) {
        groups.push({
          clientCompanyId,
          designation,
          designationAmount: '0',
          days: input.days,
          nightDays: input.nightDays,
          extraDuties: input.extraDuties,
          nightExtraDuties: input.nightExtraDuties,
          daysPresent: [],
          nightDaysPresent: [],
          extraDutiesDays: [],
          nightExtraDutiesDays: [],
        });
      } else {
        const currentGroup = groups[targetGroupIndex] as {
          clientCompanyId: string;
          designation?: string;
          designationAmount?: string;
          days?: number;
          nightDays?: number;
          extraDuties?: number;
          nightExtraDuties?: number;
        };
        groups[targetGroupIndex] = {
          ...currentGroup,
          designation:
            currentGroup.designation &&
            String(currentGroup.designation).trim() &&
            String(currentGroup.designation).trim().toLowerCase() !== 'employee'
              ? currentGroup.designation
              : designation,
          days: input.days,
          nightDays: input.nightDays,
          extraDuties: input.extraDuties,
          nightExtraDuties: input.nightExtraDuties,
          daysPresent: [],
          nightDaysPresent: [],
          extraDutiesDays: [],
          nightExtraDutiesDays: [],
        };
      }

      if (!groups.length) {
        operations.push(
          this.attendanceModel.findByIdAndDelete(existing._id).exec(),
        );
        continue;
      }

      const totalDays = groups.reduce(
        (sum, group) =>
          sum + Number(group.days || 0) + Number(group.nightDays || 0),
        0,
      );
      const totalExtraDuties = groups.reduce(
        (sum, group) =>
          sum +
          Number(group.extraDuties || 0) +
          Number(group.nightExtraDuties || 0),
        0,
      );

      operations.push(
        this.attendanceModel
          .findByIdAndUpdate(existing._id, {
            groups,
            totalDays,
            totalExtraDuties,
          })
          .exec(),
      );
    }

    await Promise.all(operations);

    const detailedLogs: any = { added: [], updated: [], removed: [] };
    const biodataMap = new Map();
    const biodataDetails = await this.biodataModel
      .find({ _id: { $in: Array.from(candidateEmployeeIds) } })
      .exec();
    biodataDetails.forEach((b) => biodataMap.set(String(b._id), b));

    for (const employeeId of candidateEmployeeIds) {
      const existing = existingByBiodataId.get(employeeId);
      const biodata = biodataMap.get(employeeId);
      const name = biodata
        ? biodata.name || `${biodata.firstName} ${biodata.lastName}`
        : 'Unknown';
      const photo = biodata?.photo;

      const input = normalizedInputs.get(employeeId) || {
        days: 0,
        nightDays: 0,
        extraDuties: 0,
        nightExtraDuties: 0,
      };
      const shouldKeep =
        input.days > 0 ||
        input.nightDays > 0 ||
        input.extraDuties > 0 ||
        input.nightExtraDuties > 0;

      const beforeGroup = existing?.groups.find(
        (g) => String(g.clientCompanyId) === clientCompanyId,
      );
      const before = beforeGroup
        ? {
            days: beforeGroup.days || 0,
            nightDays: beforeGroup.nightDays || 0,
            extraDuties: beforeGroup.extraDuties || 0,
            nightExtraDuties: beforeGroup.nightExtraDuties || 0,
          }
        : null;

      const after = shouldKeep
        ? {
            days: input.days,
            nightDays: input.nightDays,
            extraDuties: input.extraDuties,
            nightExtraDuties: input.nightExtraDuties,
          }
        : null;

      if (!existing && shouldKeep) {
        detailedLogs.added.push({ biodataId: employeeId, name, photo, after });
      } else if (existing && !shouldKeep) {
        detailedLogs.removed.push({
          biodataId: employeeId,
          name,
          photo,
          before,
        });
      } else if (existing && shouldKeep) {
        const hasChanges = JSON.stringify(before) !== JSON.stringify(after);
        if (hasChanges) {
          detailedLogs.updated.push({
            biodataId: employeeId,
            name,
            photo,
            before,
            after,
          });
        }
      }
    }

    await this.activityLogService.create({
      userId: user.id,
      userName:
        [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
      userEmail: user.email,
      action: 'Bulk Monthly Attendance Saved',
      clientCompanyId,
      details: JSON.stringify({
        month: payload.month,
        year: payload.year,
        summary: {
          added: detailedLogs.added.length,
          updated: detailedLogs.updated.length,
          removed: detailedLogs.removed.length,
        },
        logs: detailedLogs,
      }),
    });

    return this.getBulkMonthly({ clientCompanyId, month, year });
  }

  async getBulkMonthly(query: QueryBulkMonthlyAttendanceDto) {
    const clientCompanyId = String(query.clientCompanyId || '').trim();
    if (!clientCompanyId) {
      throw new BadRequestException('clientCompanyId is required');
    }
    const month = this.normalizeMonth(query.month);
    const year = this.normalizeYear(query.year);

    const records = await this.attendanceModel
      .find({
        month,
        year,
        'groups.clientCompanyId': clientCompanyId,
      })
      .exec();

    const employees = records
      .map((record) => {
        const group = record.groups.find(
          (entry) => String(entry.clientCompanyId) === clientCompanyId,
        );
        if (!group) return null;
        return {
          employeeId: String(record.biodataId),
          days: Number(group.days || 0),
          nightDays: Number((group as any).nightDays || 0),
          extraDuties: Number(group.extraDuties || 0),
          nightExtraDuties: Number((group as any).nightExtraDuties || 0),
        };
      })
      .filter(
        (
          entry,
        ): entry is {
          employeeId: string;
          days: number;
          nightDays: number;
          extraDuties: number;
          nightExtraDuties: number;
        } => Boolean(entry),
      );

    return {
      clientCompanyId,
      month,
      year,
      employees,
    };
  }

  private normalizeIds(values?: string[]): string[] {
    if (!Array.isArray(values)) return [];
    return Array.from(
      new Set(
        values
          .map((value) => String(value || '').trim())
          .filter((value) => Boolean(value)),
      ),
    );
  }

  private normalizeMonth(value: unknown): string {
    const raw = String(value || '').trim();
    const index = ClientCompanyAttendanceService.MONTHS.findIndex(
      (month) => month.toLowerCase() === raw.toLowerCase(),
    );
    if (index < 0) {
      throw new BadRequestException('Invalid month.');
    }
    return ClientCompanyAttendanceService.MONTHS[index];
  }

  private normalizeYear(value: unknown): number {
    const year = Number(value);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      throw new BadRequestException('Invalid year.');
    }
    return year;
  }

  private clampMonthValue(value: unknown): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 0;
    const safe = Math.max(0, Math.min(31, Math.trunc(parsed)));
    return safe;
  }

  private parseDateParts(dateString: string): {
    month: string;
    year: number;
    day: number;
  } {
    const value = String(dateString || '').trim();
    const [rawYear, rawMonth, rawDay] = value.split('-');
    const year = Number(rawYear);
    const monthNumber = Number(rawMonth);
    const day = Number(rawDay);

    if (
      !year ||
      !monthNumber ||
      !day ||
      !Number.isInteger(year) ||
      !Number.isInteger(monthNumber) ||
      !Number.isInteger(day) ||
      monthNumber < 1 ||
      monthNumber > 12 ||
      day < 1 ||
      day > 31
    ) {
      throw new BadRequestException('Invalid date. Use YYYY-MM-DD format.');
    }

    return {
      month: ClientCompanyAttendanceService.MONTHS[monthNumber - 1],
      year,
      day,
    };
  }

  private toggleDaySelection(
    days: number[],
    day: number,
    selected: boolean,
  ): number[] {
    const unique = new Set(
      (Array.isArray(days) ? days : [])
        .map((value) => Number(value))
        .filter(
          (value) => Number.isInteger(value) && value >= 1 && value <= 31,
        ),
    );
    if (selected) {
      unique.add(day);
    } else {
      unique.delete(day);
    }
    return Array.from(unique).sort((a, b) => a - b);
  }

  private async prefillDesignationCache(
    employeeIds: string[],
    cache: Map<string, string>,
  ) {
    const ids = employeeIds
      .map((id) => String(id || '').trim())
      .filter((id) => Boolean(id));
    if (!ids.length) return;

    const [biodatas, gunmen] = await Promise.all([
      this.biodataModel
        .find({ _id: { $in: ids } })
        .select('_id post')
        .exec(),
      this.gunmanModel
        .find({ _id: { $in: ids } })
        .select('_id post')
        .exec(),
    ]);

    biodatas.forEach((b) => {
      const post = String((b as any)?.post || '').trim() || 'Employee';
      cache.set(String(b._id), post);
    });
    gunmen.forEach((g) => {
      const post = String((g as any)?.post || '').trim() || 'Employee';
      cache.set(String(g._id), post);
    });
  }

  private async resolveEmployeeDesignation(
    employeeId: string,
    cache: Map<string, string>,
  ): Promise<string> {
    const key = String(employeeId || '').trim();
    if (!key) return 'Employee';
    const cached = cache.get(key);
    if (cached) return cached;

    try {
      const biodata = await this.biodataService.findOne(key);
      const biodataPost = String((biodata as any)?.post || '').trim();
      if (biodataPost) {
        cache.set(key, biodataPost);
        return biodataPost;
      }
    } catch {}

    try {
      const gunman = await this.gunmanService.findOne(key);
      const gunmanPost = String((gunman as any)?.post || '').trim();
      if (gunmanPost) {
        cache.set(key, gunmanPost);
        return gunmanPost;
      }
    } catch {}

    cache.set(key, 'Employee');
    return 'Employee';
  }

  private normalizePayload<
    T extends
      | CreateClientCompanyAttendanceDto
      | UpdateClientCompanyAttendanceDto,
  >(payload: T): T {
    if (!payload.groups) {
      return payload;
    }
    const normalizedGroups = payload.groups.map((group) => {
      const daysPresent = group.daysPresent || [];
      const nightDaysPresent = (group as any).nightDaysPresent || [];
      const extraDutiesDays = group.extraDutiesDays || [];
      const nightExtraDutiesDays = (group as any).nightExtraDutiesDays || [];

      const days =
        daysPresent.length > 0 ? daysPresent.length : Number(group.days || 0);
      const nightDays =
        nightDaysPresent.length > 0
          ? nightDaysPresent.length
          : Number((group as any).nightDays || 0);
      const extraDuties =
        extraDutiesDays.length > 0
          ? extraDutiesDays.length
          : Number(group.extraDuties || 0);
      const nightExtraDuties =
        nightExtraDutiesDays.length > 0
          ? nightExtraDutiesDays.length
          : Number((group as any).nightExtraDuties || 0);

      return {
        ...group,
        days,
        nightDays,
        extraDuties,
        nightExtraDuties,
      };
    });

    const totalDays = normalizedGroups.reduce(
      (sum, group) => sum + (group.days || 0) + ((group as any).nightDays || 0),
      0,
    );
    const totalExtraDuties = normalizedGroups.reduce(
      (sum, group) =>
        sum + (group.extraDuties || 0) + ((group as any).nightExtraDuties || 0),
      0,
    );

    return {
      ...payload,
      groups: normalizedGroups,
      totalDays,
      totalExtraDuties,
    };
  }

  private async withBiodata(
    attendance: ClientCompanyAttendance,
  ): Promise<ClientCompanyAttendance> {
    try {
      const biodata = await this.biodataService.findOne(attendance.biodataId);
      return { ...attendance, biodata, area: biodata?.area };
    } catch {
      return attendance;
    }
  }

  private toDomain(
    attendance: ClientCompanyAttendanceSchemaDocument,
  ): ClientCompanyAttendance {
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
        nightDays: group.nightDays || 0,
        extraDuties: group.extraDuties || 0,
        nightExtraDuties: group.nightExtraDuties || 0,
        daysPresent: group.daysPresent || [],
        nightDaysPresent: (group as any).nightDaysPresent || [],
        extraDutiesDays: group.extraDutiesDays || [],
        nightExtraDutiesDays: (group as any).nightExtraDutiesDays || [],
      })),
      totalDays: attendance.totalDays || 0,
      totalExtraDuties: attendance.totalExtraDuties || 0,
      createdAt: attendance.createdAt,
      updatedAt: attendance.updatedAt,
    };
  }
}
