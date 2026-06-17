import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CompanyRepository } from '../../company.repository';
import {
  CompanySchemaClass,
  CompanySchemaDocument,
} from '../entities/company.schema';
import { CreateCompanyDto } from '../../../../dto/create-company.dto';
import { Company } from '../../../../domain/company';
import { UpdateCompanyDto } from '../../../../dto/update-company.dto';

@Injectable()
export class CompanyDocumentRepository implements CompanyRepository {
  constructor(
    @InjectModel(CompanySchemaClass.name)
    private companyModel: Model<CompanySchemaDocument>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const company = new this.companyModel(createCompanyDto);
    const savedCompany = await company.save();
    return this.toDomain(savedCompany);
  }

  async findOne(): Promise<Company | null> {
    const company = await this.companyModel.findOne().exec();
    return company ? this.toDomain(company) : null;
  }

  async update(updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    const company = await this.companyModel.findOneAndUpdate(
      {},
      updateCompanyDto,
      { new: true, upsert: true },
    );
    return this.toDomain(company);
  }

  async remove(): Promise<void> {
    await this.companyModel.deleteMany({});
  }

  private toDomain(company: CompanySchemaDocument): Company {
    return {
      id: company._id.toString(),
      name: company.name,
      address: company.address,
      phone1: company.phone1,
      phone2: company.phone2 || '',
      website: company.website || '',
      email: company.email || '',
      companyAccountNumber: company.companyAccountNumber || '',
      bankName: company.bankName || '',
      ifscCode: company.ifscCode || '',
      bankBranch: company.bankBranch || '',
      panNo: company.panNo || '',
      gstNo: company.gstNo || '',
      subtitle: company.subtitle || '',
      pfCode: company.pfCode || '',
      esicCode: company.esicCode || '',
      logo: company.logo || '',
      areaList: company.areaList || [],
      createdAt: company.createdAt,
      updatedAt: company.updatedAt,
      deletedAt: company.deletedAt,
    };
  }
}
