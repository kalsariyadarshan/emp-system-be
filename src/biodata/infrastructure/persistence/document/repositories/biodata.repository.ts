import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  BiodataSchemaClass,
  BiodataSchemaDocument,
} from '../entities/biodata.schema';
import { Biodata } from '../../../../domain/biodata';
import { BiodataRepository } from '../../../../infrastructure/persistence/biodata.repository';

@Injectable()
export class BiodataDocumentRepository implements BiodataRepository {
  constructor(
    @InjectModel(BiodataSchemaClass.name)
    private readonly biodataModel: Model<BiodataSchemaDocument>,
  ) {}

  async create(data: Partial<Biodata>): Promise<Biodata> {
    const biodata = new this.biodataModel(data);
    const savedBiodata = await biodata.save();
    return this.toDomain(savedBiodata);
  }

  async findById(id: string): Promise<Biodata | null> {
    const biodata = await this.biodataModel.findById(id).exec();
    return biodata ? this.toDomain(biodata) : null;
  }

  async findAll(query: any): Promise<{ data: Biodata[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      area,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const filter: any = {};

    if (area) {
      filter.area = { $regex: area, $options: 'i' };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { aadharNumber: { $regex: search, $options: 'i' } },
        { mobileNumber: { $regex: search, $options: 'i' } },
        { post: { $regex: search, $options: 'i' } },
        { unitDeployedAt: { $regex: search, $options: 'i' } },
        { permanentAddress: { $regex: search, $options: 'i' } },
        { area: { $regex: search, $options: 'i' } },
        { localAddress: { $regex: search, $options: 'i' } },
      ];
    }

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.biodataModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.biodataModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.toDomain(item)),
      total,
    };
  }

  async update(id: string, data: Partial<Biodata>): Promise<Biodata | null> {
    const biodata = await this.biodataModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    return biodata ? this.toDomain(biodata) : null;
  }

  async delete(id: string): Promise<void> {
    await this.biodataModel.findByIdAndDelete(id).exec();
  }

  async findByAadharNumber(aadharNumber: string): Promise<Biodata | null> {
    const biodata = await this.biodataModel.findOne({ aadharNumber }).exec();
    return biodata ? this.toDomain(biodata) : null;
  }

  private toDomain(biodata: BiodataSchemaDocument): Biodata {
    return {
      id: biodata._id.toString(),
      name: biodata.name,
      fathersName: biodata.fathersName,
      mothersName: biodata.mothersName,
      nomineeRelation: biodata.nomineeRelation,
      dateOfBirth: biodata.dateOfBirth,
      permanentAddress: biodata.permanentAddress,
      localAddress: biodata.localAddress,
      area: biodata.area,
      height: biodata.height,
      weight: biodata.weight,
      education: biodata.education,
      unitDeployedAt: biodata.unitDeployedAt,
      deployedDate: biodata.deployedDate,
      post: biodata.post,
      aadharNumber: biodata.aadharNumber,
      mobileNumber: biodata.mobileNumber,
      referencePersonName: biodata.referencePersonName,
      employeeId: biodata.employeeId,
      photo: biodata.photo,
      aadharCardFront: biodata.aadharCardFront,
      aadharCardBack: biodata.aadharCardBack,
      gramSarpanchName: biodata.gramSarpanchName,
      gramSarpanchPhone: biodata.gramSarpanchPhone,
      bankingDetails: biodata.bankingDetails,
      uan: biodata.uan,
      pf: biodata.pf,
      esic: biodata.esic,
      bankName: biodata.bankName,
      accountNo: biodata.accountNo,
      accountHolderName: biodata.accountHolderName,
      method: biodata.method,
      ifscCode: biodata.ifscCode,
      bankAddress: biodata.bankAddress,
      createdAt: biodata.createdAt,
      updatedAt: biodata.updatedAt,
      deletedAt: biodata.deletedAt,
    };
  }
}
