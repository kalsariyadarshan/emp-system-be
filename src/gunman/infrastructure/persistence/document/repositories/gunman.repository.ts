import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  GunmanSchemaClass,
  GunmanSchemaDocument,
} from '../entities/gunman.schema';
import { Gunman } from '../../../../domain/gunman';
import { GunmanRepository } from '../../../../infrastructure/persistence/gunman.repository';

@Injectable()
export class GunmanDocumentRepository implements GunmanRepository {
  constructor(
    @InjectModel(GunmanSchemaClass.name)
    private readonly gunmanModel: Model<GunmanSchemaDocument>,
  ) {}

  async create(data: Partial<Gunman>): Promise<Gunman> {
    const gunman = new this.gunmanModel(data);
    const savedGunman = await gunman.save();
    return this.toDomain(savedGunman);
  }

  async findById(id: string): Promise<Gunman | null> {
    const gunman = await this.gunmanModel.findById(id).exec();
    return gunman ? this.toDomain(gunman) : null;
  }

  async findAll(query: any): Promise<{ data: Gunman[]; total: number }> {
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
      this.gunmanModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.gunmanModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.toDomain(item)),
      total,
    };
  }

  async update(id: string, data: Partial<Gunman>): Promise<Gunman | null> {
    const gunman = await this.gunmanModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    return gunman ? this.toDomain(gunman) : null;
  }

  async delete(id: string): Promise<void> {
    await this.gunmanModel.findByIdAndDelete(id).exec();
  }

  async findByAadharNumber(aadharNumber: string): Promise<Gunman | null> {
    const gunman = await this.gunmanModel.findOne({ aadharNumber }).exec();
    return gunman ? this.toDomain(gunman) : null;
  }

  private toDomain(gunman: GunmanSchemaDocument): Gunman {
    return {
      id: gunman._id.toString(),
      name: gunman.name,
      fathersName: gunman.fathersName,
      mothersName: gunman.mothersName,
      nomineeRelation: gunman.nomineeRelation,
      dateOfBirth: gunman.dateOfBirth,
      permanentAddress: gunman.permanentAddress,
      gunLicenseNo: gunman.gunLicenseNo,
      dateOfIssue: gunman.dateOfIssue,
      armDescriptions: gunman.armDescriptions,
      areaOfValidityOfLicense: gunman.areaOfValidityOfLicense,
      licenseIssuingAuthority: gunman.licenseIssuingAuthority,
      licenseValidUpto: gunman.licenseValidUpto,
      localAddress: gunman.localAddress,
      area: gunman.area,
      height: gunman.height,
      weight: gunman.weight,
      education: gunman.education,
      unitDeployedAt: gunman.unitDeployedAt,
      deployedDate: gunman.deployedDate,
      post: gunman.post,
      aadharNumber: gunman.aadharNumber,
      mobileNumber: gunman.mobileNumber,
      referencePersonName: gunman.referencePersonName,
      employeeId: gunman.employeeId,
      photo: gunman.photo,
      aadharCardFront: gunman.aadharCardFront,
      aadharCardBack: gunman.aadharCardBack,
      gramSarpanchName: gunman.gramSarpanchName,
      gramSarpanchPhone: gunman.gramSarpanchPhone,
      bankingDetails: gunman.bankingDetails,
      gunmanLicense: gunman.gunmanLicense,
      renewalDate: gunman.renewalDate,
      dateFromWhichDeployed: gunman.dateFromWhichDeployed,
      uan: gunman.uan,
      pf: gunman.pf,
      esic: gunman.esic,
      bankName: gunman.bankName,
      accountNo: gunman.accountNo,
      accountHolderName: gunman.accountHolderName,
      method: gunman.method,
      ifscCode: gunman.ifscCode,
      bankAddress: gunman.bankAddress,
      createdAt: gunman.createdAt,
      updatedAt: gunman.updatedAt,
      deletedAt: gunman.deletedAt,
    };
  }
}
