import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { GunmanRepository } from './infrastructure/persistence/gunman.repository';
import { CreateGunmanDto } from './dto/create-gunman.dto';
import { UpdateGunmanDto } from './dto/update-gunman.dto';
import { QueryGunmanDto } from './dto/query-gunman.dto';
import { Gunman } from './domain/gunman';

@Injectable()
export class GunmanService {
  constructor(private readonly gunmanRepository: GunmanRepository) {}

  async create(createGunmanDto: CreateGunmanDto): Promise<Gunman> {
    // Check if Aadhar number already exists
    const existingGunman = await this.gunmanRepository.findByAadharNumber(
      createGunmanDto.aadharNumber,
    );

    if (existingGunman) {
      throw new ConflictException(
        'Gunman with this Aadhar number already exists',
      );
    }

    const gunmanData: Partial<Gunman> = {
      name: createGunmanDto.name,
      fathersName: createGunmanDto.fathersName,
      mothersName: createGunmanDto.mothersName,
      nomineeRelation: createGunmanDto.nomineeRelation,
      dateOfBirth: new Date(createGunmanDto.dateOfBirth),
      permanentAddress: createGunmanDto.permanentAddress,
      gunLicenseNo: createGunmanDto.gunLicenseNo,
      dateOfIssue: createGunmanDto.dateOfIssue
        ? new Date(createGunmanDto.dateOfIssue)
        : undefined,
      armDescriptions: createGunmanDto.armDescriptions,
      areaOfValidityOfLicense: createGunmanDto.areaOfValidityOfLicense,
      licenseIssuingAuthority: createGunmanDto.licenseIssuingAuthority,
      licenseValidUpto: createGunmanDto.licenseValidUpto
        ? new Date(createGunmanDto.licenseValidUpto)
        : undefined,
      localAddress: createGunmanDto.localAddress,
      area: createGunmanDto.area,
      height: createGunmanDto.height,
      weight: createGunmanDto.weight,
      education: createGunmanDto.education,
      unitDeployedAt: createGunmanDto.unitDeployedAt,
      deployedDate: new Date(createGunmanDto.deployedDate),
      post: createGunmanDto.post,
      aadharNumber: createGunmanDto.aadharNumber,
      mobileNumber: createGunmanDto.mobileNumber,
      referencePersonName: createGunmanDto.referencePersonName,
      employeeId: createGunmanDto.employeeId,
      photo: createGunmanDto.photo,
      aadharCardFront: createGunmanDto.aadharCardFront,
      aadharCardBack: createGunmanDto.aadharCardBack,
      gramSarpanchName: createGunmanDto.gramSarpanchName,
      gramSarpanchPhone: createGunmanDto.gramSarpanchPhone,
      bankingDetails: createGunmanDto.bankingDetails,
      gunmanLicense: createGunmanDto.gunmanLicense,
      renewalDate: createGunmanDto.renewalDate,
      dateFromWhichDeployed: createGunmanDto.dateFromWhichDeployed
        ? new Date(createGunmanDto.dateFromWhichDeployed)
        : undefined,
    };

    return this.gunmanRepository.create(gunmanData);
  }

  findAll(query: QueryGunmanDto): Promise<{ data: Gunman[]; total: number }> {
    return this.gunmanRepository.findAll(query);
  }

  async findOne(id: string): Promise<Gunman> {
    const gunman = await this.gunmanRepository.findById(id);

    if (!gunman) {
      throw new NotFoundException('Gunman not found');
    }

    return gunman;
  }

  async update(id: string, updateGunmanDto: UpdateGunmanDto): Promise<Gunman> {
    const existingGunman = await this.gunmanRepository.findById(id);

    if (!existingGunman) {
      throw new NotFoundException('Gunman not found');
    }

    // Check if Aadhar number is being updated and if it already exists
    if (
      updateGunmanDto.aadharNumber &&
      updateGunmanDto.aadharNumber !== existingGunman.aadharNumber
    ) {
      const gunmanWithSameAadhar =
        await this.gunmanRepository.findByAadharNumber(
          updateGunmanDto.aadharNumber,
        );

      if (gunmanWithSameAadhar) {
        throw new ConflictException(
          'Gunman with this Aadhar number already exists',
        );
      }
    }

    const updateData: any = {
      ...updateGunmanDto,
      ...(updateGunmanDto.dateOfBirth && {
        dateOfBirth: new Date(updateGunmanDto.dateOfBirth),
      }),
      ...(updateGunmanDto.deployedDate && {
        deployedDate: new Date(updateGunmanDto.deployedDate),
      }),
      ...(updateGunmanDto.dateOfIssue && {
        dateOfIssue: new Date(updateGunmanDto.dateOfIssue),
      }),
      ...(updateGunmanDto.licenseValidUpto && {
        licenseValidUpto: new Date(updateGunmanDto.licenseValidUpto),
      }),
      ...(updateGunmanDto.dateFromWhichDeployed && {
        dateFromWhichDeployed: new Date(updateGunmanDto.dateFromWhichDeployed),
      }),
    };

    const updatedGunman = await this.gunmanRepository.update(id, updateData);

    if (!updatedGunman) {
      throw new NotFoundException('Gunman not found');
    }

    return updatedGunman;
  }

  async remove(id: string): Promise<void> {
    const gunman = await this.gunmanRepository.findById(id);

    if (!gunman) {
      throw new NotFoundException('Gunman not found');
    }

    await this.gunmanRepository.delete(id);
  }

  async exportToCsv(): Promise<string> {
    // Get all gunman records without pagination
    const { data: allGunman } = await this.gunmanRepository.findAll({
      page: 1,
      limit: 10000, // Large number to get all records
    });

    // Define CSV headers
    const headers = [
      'ID',
      'Employee ID',
      'Name',
      "Father's Name",
      "Mother's Name",
      'Nominee Name',
      'Nominee Relation',
      'Date of Birth',
      'Permanent Address',
      'Gun License No',
      'Date Of Issue',
      'Arm Descriptions',
      'Area of Validity of License',
      'License Issuing Authority',
      'License Valid Upto',
      'Local Address',
      'Height',
      'Weight',
      'Education',
      'Unit Deployed At',
      'Deployed Date',
      'Post',
      'Aadhar Number',
      'Mobile Number',
      'Reference Person Name',
      'Photo URL',
      'Aadhar Card Front URL',
      'Aadhar Card Back URL',
      'Gram Sarpanch Name',
      'Gram Sarpanch Phone',
      'Banking Details URL',
      'Gunman License URL',
      'Renewal Date URL',
      'Date From Which Deployed',
      'Created At',
      'Updated At',
    ];

    // Convert data to CSV format
    const csvRows = [headers.join(',')];

    allGunman.forEach((gunman) => {
      const row = [
        gunman.id,
        gunman.employeeId || '',
        `"${gunman.name}"`,
        `"${gunman.fathersName}"`,
        `"${gunman.mothersName}"`,
        `"${gunman.nomineeRelation || ''}"`,
        gunman.dateOfBirth.toISOString().split('T')[0],
        `"${gunman.permanentAddress.replace(/"/g, '""')}"`,
        gunman.gunLicenseNo || '',
        gunman.dateOfIssue
          ? gunman.dateOfIssue.toISOString().split('T')[0]
          : '',
        `"${gunman.armDescriptions || ''}"`,
        `"${gunman.areaOfValidityOfLicense || ''}"`,
        `"${gunman.licenseIssuingAuthority || ''}"`,
        gunman.licenseValidUpto
          ? gunman.licenseValidUpto.toISOString().split('T')[0]
          : '',
        `"${gunman.localAddress.replace(/"/g, '""')}"`,
        `"${gunman.height}"`,
        `"${gunman.weight}"`,
        `"${gunman.education}"`,
        `"${gunman.unitDeployedAt}"`,
        gunman.deployedDate.toISOString().split('T')[0],
        `"${gunman.post}"`,
        gunman.aadharNumber,
        gunman.mobileNumber,
        `"${gunman.referencePersonName}"`,
        gunman.photo || '',
        gunman.aadharCardFront || '',
        gunman.aadharCardBack || '',
        `"${gunman.gramSarpanchName || ''}"`,
        gunman.gramSarpanchPhone || '',
        gunman.bankingDetails || '',
        gunman.gunmanLicense || '',
        gunman.renewalDate || '',
        gunman.dateFromWhichDeployed
          ? gunman.dateFromWhichDeployed.toISOString().split('T')[0]
          : '',
        gunman.createdAt.toISOString(),
        gunman.updatedAt.toISOString(),
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }
}
