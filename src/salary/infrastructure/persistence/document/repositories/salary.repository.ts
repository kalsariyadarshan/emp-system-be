import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  SalarySchemaClass,
  SalarySchemaDocument,
} from '../entities/salary.schema';
import { Salary, SalaryGroup } from '../../../../domain/salary';
import { SalaryRepository } from '../../salary.repository';
import { CreateSalaryDto } from '../../../../dto/create-salary.dto';
import { UpdateSalaryDto } from '../../../../dto/update-salary.dto';
import { QuerySalaryDto } from '../../../../dto/query-salary.dto';
import {
  BiodataSchemaClass,
  BiodataSchemaDocument,
} from '../../../../../biodata/infrastructure/persistence/document/entities/biodata.schema';

@Injectable()
export class SalaryDocumentRepository implements SalaryRepository {
  constructor(
    @InjectModel(SalarySchemaClass.name)
    private readonly salaryModel: Model<SalarySchemaDocument>,
    @InjectModel(BiodataSchemaClass.name)
    private readonly biodataModel: Model<BiodataSchemaDocument>,
  ) {}

  async create(createSalaryDto: CreateSalaryDto): Promise<Salary> {
    const salary = new this.salaryModel({
      ...createSalaryDto,
    });
    const savedSalary = await salary.save();
    return this.toDomain(savedSalary);
  }

  async findAll(
    query: QuerySalaryDto,
  ): Promise<{ data: Salary[]; total: number }> {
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

    const filter: any = {};

    if (biodataId) {
      filter.biodataId = biodataId;
    }

    if (month) {
      filter.month = month;
    }

    // Filter by client company inside salary groups
    if (clientCompanyId) {
      filter['groups.clientCompanyId'] = clientCompanyId;
    }

    // Filter by year (prefer year field, fallback to createdAt for backward compatibility)
    if (year) {
      const startDate = new Date(year, 0, 1); // January 1st of the year
      const endDate = new Date(year, 11, 31, 23, 59, 59, 999); // December 31st of the year
      filter.$or = [
        { year: year },
        {
          year: { $exists: false },
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      ];
    }

    // Filter by area - need to get biodataIds first
    if (area) {
      const biodataWithArea = await this.biodataModel
        .find({ area: { $regex: area, $options: 'i' } })
        .select('_id')
        .exec();
      const biodataIds = biodataWithArea.map((b) => b._id.toString());

      if (biodataIds.length > 0) {
        filter.biodataId = { $in: biodataIds };
      } else {
        // If no biodata found with this area, return empty result
        filter.biodataId = { $in: [] };
      }
    }

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.salaryModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.salaryModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.toDomain(item)),
      total,
    };
  }

  async findById(id: string): Promise<Salary | null> {
    const salary = await this.salaryModel.findById(id).exec();
    return salary ? this.toDomain(salary) : null;
  }

  async update(
    id: string,
    updateSalaryDto: UpdateSalaryDto,
  ): Promise<Salary | null> {
    const salary = await this.salaryModel
      .findByIdAndUpdate(id, updateSalaryDto, { new: true })
      .exec();
    return salary ? this.toDomain(salary) : null;
  }

  async delete(id: string): Promise<void> {
    await this.salaryModel.findByIdAndDelete(id).exec();
  }

  async deleteByYear(year: number): Promise<number> {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59, 999);
    const result = await this.salaryModel
      .deleteMany({
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      })
      .exec();
    return result.deletedCount || 0;
  }

  async deleteByMonthAndYear(month: string, year: number): Promise<number> {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59, 999);
    const result = await this.salaryModel
      .deleteMany({
        month,
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      })
      .exec();
    return result.deletedCount || 0;
  }

  private toDomain(salary: SalarySchemaDocument): Salary {
    return {
      id: salary._id.toString(),
      biodataId: salary.biodataId,
      month: salary.month,
      groups: salary.groups.map((group) => ({
        clientCompanyId: group.clientCompanyId,
        designation: group.designation,
        designationAmount: group.designationAmount,
        days: group.days,
        pTax: group.pTax,
        medical: group.medical,
        dailyRate: group.dailyRate || 0,
        calculatedSalary: group.calculatedSalary || 0,
        daysPresent: group.daysPresent || [],
        extraDuties: group.extraDuties || 0,
        extraDutiesDays: group.extraDutiesDays || [],
      })) as SalaryGroup[],
      mess: salary.mess || 0,
      advance: salary.advance || [],
      pf: salary.pf || 0,
      esic: salary.esic || 0,
      daysInMonth: salary.daysInMonth || 0,
      totalSalary: salary.totalSalary || 0,
      medicalDeduction: salary.medicalDeduction || 0,
      netSalary: salary.netSalary || 0,
      uniform: salary.uniform || 0,
      ptaxTotal: salary.ptaxTotal || 0,
      createdAt: salary.createdAt,
      updatedAt: salary.updatedAt,
      deletedAt: salary.deletedAt,
    };
  }

  async findPreviousMonths(
    biodataId: string,
    excludeMonth: string,
  ): Promise<Array<{ month: string; netSalary: number }>> {
    const previousSalaries = await this.salaryModel
      .find({
        biodataId,
        month: { $ne: excludeMonth },
      })
      .sort({ createdAt: -1 })
      .select('month netSalary')
      .exec();

    return previousSalaries.map((salary) => ({
      month: salary.month,
      netSalary: salary.netSalary || 0,
    }));
  }
}
