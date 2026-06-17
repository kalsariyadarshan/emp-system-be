import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ClientCompanySchemaClass,
  ClientCompanySchemaDocument,
} from '../entities/client-company.schema';
import { ClientCompany } from '../../../../domain/client-company';
import { ClientCompanyRepository } from '../../client-company.repository';
import { CreateClientCompanyDto } from '../../../../dto/create-client-company.dto';
import { UpdateClientCompanyDto } from '../../../../dto/update-client-company.dto';
import { QueryClientCompanyDto } from '../../../../dto/query-client-company.dto';

@Injectable()
export class ClientCompanyDocumentRepository
  implements ClientCompanyRepository
{
  constructor(
    @InjectModel(ClientCompanySchemaClass.name)
    private readonly clientCompanyModel: Model<ClientCompanySchemaDocument>,
  ) {}

  async create(
    createClientCompanyDto: CreateClientCompanyDto,
  ): Promise<ClientCompany> {
    const clientCompany = new this.clientCompanyModel({
      ...createClientCompanyDto,
      pTax: createClientCompanyDto.pTax ?? false,
      medical: createClientCompanyDto.medical ?? false,
      enableCustomDateRange:
        createClientCompanyDto.enableCustomDateRange ?? false,
      previousMonthDay: createClientCompanyDto.previousMonthDay,
      currentMonthDay: createClientCompanyDto.currentMonthDay,
      attendanceSelectionType:
        createClientCompanyDto.attendanceSelectionType ?? 'month',
      employeeBiodataIds: createClientCompanyDto.employeeBiodataIds ?? [],
      employeeGunmanIds: createClientCompanyDto.employeeGunmanIds ?? [],
    });
    const savedClientCompany = await clientCompany.save();
    return this.toDomain(savedClientCompany);
  }

  async findAll(
    query: QueryClientCompanyDto,
  ): Promise<{ data: ClientCompany[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const filter: any = {};

    if (search) {
      filter.$or = [
        { clientCompanyName: { $regex: search, $options: 'i' } },
        { 'designations.designation': { $regex: search, $options: 'i' } },
        { 'designations.basicPay': { $regex: search, $options: 'i' } },
      ];
    }

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.clientCompanyModel
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.clientCompanyModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.toDomain(item)),
      total,
    };
  }

  async findById(id: string): Promise<ClientCompany | null> {
    const clientCompany = await this.clientCompanyModel.findById(id).exec();
    return clientCompany ? this.toDomain(clientCompany) : null;
  }

  async update(
    id: string,
    updateClientCompanyDto: UpdateClientCompanyDto,
  ): Promise<ClientCompany | null> {
    const clientCompany = await this.clientCompanyModel
      .findByIdAndUpdate(id, updateClientCompanyDto, { new: true })
      .exec();
    return clientCompany ? this.toDomain(clientCompany) : null;
  }

  async delete(id: string): Promise<void> {
    await this.clientCompanyModel.findByIdAndDelete(id).exec();
  }

  private toDomain(clientCompany: ClientCompanySchemaDocument): ClientCompany {
    return {
      id: clientCompany._id.toString(),
      clientCompanyName: clientCompany.clientCompanyName,
      pTax: clientCompany.pTax,
      medical: clientCompany.medical,
      designations: clientCompany.designations || [],
      enableCustomDateRange: clientCompany.enableCustomDateRange,
      previousMonthDay: clientCompany.previousMonthDay,
      currentMonthDay: clientCompany.currentMonthDay,
      attendanceSelectionType: clientCompany.attendanceSelectionType ?? 'month',
      employeeBiodataIds: clientCompany.employeeBiodataIds || [],
      employeeGunmanIds: clientCompany.employeeGunmanIds || [],
      createdAt: clientCompany.createdAt,
      updatedAt: clientCompany.updatedAt,
      deletedAt: clientCompany.deletedAt,
    };
  }
}
