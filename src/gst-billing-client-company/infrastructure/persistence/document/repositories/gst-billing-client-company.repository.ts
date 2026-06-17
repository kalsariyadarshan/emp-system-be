import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  GstBillingClientCompanySchemaClass,
  GstBillingClientCompanySchemaDocument,
} from '../entities/gst-billing-client-company.schema';
import { GstBillingClientCompany } from '../../../../domain/gst-billing-client-company';
import { GstBillingClientCompanyRepository } from '../../gst-billing-client-company.repository';
import { CreateGstBillingClientCompanyDto } from '../../../../dto/create-gst-billing-client-company.dto';
import { UpdateGstBillingClientCompanyDto } from '../../../../dto/update-gst-billing-client-company.dto';
import { QueryGstBillingClientCompanyDto } from '../../../../dto/query-gst-billing-client-company.dto';

@Injectable()
export class GstBillingClientCompanyDocumentRepository
  implements GstBillingClientCompanyRepository
{
  constructor(
    @InjectModel(GstBillingClientCompanySchemaClass.name)
    private readonly gstBillingClientCompanyModel: Model<GstBillingClientCompanySchemaDocument>,
  ) {}

  async create(
    createDto: CreateGstBillingClientCompanyDto,
  ): Promise<GstBillingClientCompany> {
    const record = new this.gstBillingClientCompanyModel({
      ...createDto,
      gstNo: createDto.gstNo?.trim() ?? '',
      isActive: createDto.isActive ?? true,
      isServiceCharge: createDto.isServiceCharge ?? false,
      serviceCharges: createDto.serviceCharges ?? 0,
      isPf: createDto.isPf ?? false,
      pfCharges: createDto.pfCharges ?? 12,
      isEsic: createDto.isEsic ?? false,
      esicCharges: createDto.esicCharges ?? 3.25,
      designationDetails: createDto.designationDetails ?? [],
    });
    const saved = await record.save();
    return this.toDomain(saved);
  }

  async findAll(
    query: QueryGstBillingClientCompanyDto,
  ): Promise<{ data: GstBillingClientCompany[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      billingType,
    } = query;

    const filterConditions: Record<string, unknown>[] = [];

    if (search) {
      filterConditions.push({
        $or: [
          { companyName: { $regex: search, $options: 'i' } },
          { billName: { $regex: search, $options: 'i' } },
          { gstNo: { $regex: search, $options: 'i' } },
          { city: { $regex: search, $options: 'i' } },
          { area: { $regex: search, $options: 'i' } },
          {
            'designationDetails.designation': { $regex: search, $options: 'i' },
          },
        ],
      });
    }

    if (billingType === 'gst') {
      filterConditions.push({ gstNo: { $exists: true, $ne: '' } });
    }

    if (billingType === 'without_gst') {
      filterConditions.push({
        $or: [{ gstNo: { $exists: false } }, { gstNo: '' }, { gstNo: null }],
      });
    }

    const filter =
      filterConditions.length > 0 ? { $and: filterConditions } : {};

    const sort: Record<string, 1 | -1> = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.gstBillingClientCompanyModel
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.gstBillingClientCompanyModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.toDomain(item)),
      total,
    };
  }

  async findById(id: string): Promise<GstBillingClientCompany | null> {
    const record = await this.gstBillingClientCompanyModel.findById(id).exec();
    return record ? this.toDomain(record) : null;
  }

  async update(
    id: string,
    updateDto: UpdateGstBillingClientCompanyDto,
  ): Promise<GstBillingClientCompany | null> {
    const record = await this.gstBillingClientCompanyModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    return record ? this.toDomain(record) : null;
  }

  async delete(id: string): Promise<void> {
    await this.gstBillingClientCompanyModel.findByIdAndDelete(id).exec();
  }

  private toDomain(
    item: GstBillingClientCompanySchemaDocument,
  ): GstBillingClientCompany {
    return {
      id: item._id.toString(),
      companyName: item.companyName,
      billName: item.billName,
      gstNo: item.gstNo,
      contactPerson: item.contactPerson,
      mobileNo: item.mobileNo,
      phoneNo: item.phoneNo,
      email: item.email,
      isActive: item.isActive,
      isServiceCharge: item.isServiceCharge,
      serviceCharges: item.serviceCharges,
      isPf: item.isPf,
      pfCharges: item.pfCharges,
      isEsic: item.isEsic,
      esicCharges: item.esicCharges,
      designationDetails: item.designationDetails || [],
      remark: item.remark,
      address: item.address,
      city: item.city,
      area: item.area,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      deletedAt: item.deletedAt,
    };
  }
}
