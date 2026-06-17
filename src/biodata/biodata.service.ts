import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { BiodataRepository } from './infrastructure/persistence/biodata.repository';
import { CreateBiodataDto } from './dto/create-biodata.dto';
import { UpdateBiodataDto } from './dto/update-biodata.dto';
import { QueryBiodataDto } from './dto/query-biodata.dto';
import { Biodata } from './domain/biodata';

@Injectable()
export class BiodataService {
  constructor(private readonly biodataRepository: BiodataRepository) {}

  async create(createBiodataDto: CreateBiodataDto): Promise<Biodata> {
    // Check if Aadhar number already exists
    const existingBiodata = await this.biodataRepository.findByAadharNumber(
      createBiodataDto.aadharNumber,
    );

    if (existingBiodata) {
      throw new ConflictException(
        'Biodata with this Aadhar number already exists',
      );
    }

    const biodataData = {
      ...createBiodataDto,
      dateOfBirth: new Date(createBiodataDto.dateOfBirth),
      deployedDate: new Date(createBiodataDto.deployedDate),
    };

    return this.biodataRepository.create(biodataData);
  }

  async findAll(
    query: QueryBiodataDto,
  ): Promise<{ data: Biodata[]; total: number }> {
    return this.biodataRepository.findAll(query);
  }

  async findOne(id: string): Promise<Biodata> {
    const biodata = await this.biodataRepository.findById(id);

    if (!biodata) {
      throw new NotFoundException('Biodata not found');
    }

    return biodata;
  }

  async update(
    id: string,
    updateBiodataDto: UpdateBiodataDto,
  ): Promise<Biodata> {
    const existingBiodata = await this.biodataRepository.findById(id);

    if (!existingBiodata) {
      throw new NotFoundException('Biodata not found');
    }

    // Check if Aadhar number is being updated and if it already exists
    if (
      updateBiodataDto.aadharNumber &&
      updateBiodataDto.aadharNumber !== existingBiodata.aadharNumber
    ) {
      const biodataWithSameAadhar =
        await this.biodataRepository.findByAadharNumber(
          updateBiodataDto.aadharNumber,
        );

      if (biodataWithSameAadhar) {
        throw new ConflictException(
          'Biodata with this Aadhar number already exists',
        );
      }
    }

    const updateData: any = {
      ...updateBiodataDto,
      ...(updateBiodataDto.dateOfBirth && {
        dateOfBirth: new Date(updateBiodataDto.dateOfBirth),
      }),
      ...(updateBiodataDto.deployedDate && {
        deployedDate: new Date(updateBiodataDto.deployedDate),
      }),
    };

    const updatedBiodata = await this.biodataRepository.update(id, updateData);

    if (!updatedBiodata) {
      throw new NotFoundException('Biodata not found');
    }

    return updatedBiodata;
  }

  async remove(id: string): Promise<void> {
    const biodata = await this.biodataRepository.findById(id);

    if (!biodata) {
      throw new NotFoundException('Biodata not found');
    }

    await this.biodataRepository.delete(id);
  }

  async exportToCsv(): Promise<string> {
    // Get all biodata records without pagination
    const { data: allBiodata } = await this.biodataRepository.findAll({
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
      'Created At',
      'Updated At',
    ];

    // Convert data to CSV format
    const csvRows = [headers.join(',')];

    allBiodata.forEach((biodata) => {
      const row = [
        biodata.id,
        biodata.employeeId || '',
        `"${biodata.name}"`,
        `"${biodata.fathersName}"`,
        `"${biodata.mothersName}"`,
        `"${biodata.nomineeRelation || ''}"`,
        biodata.dateOfBirth.toISOString().split('T')[0],
        `"${biodata.permanentAddress.replace(/"/g, '""')}"`,
        `"${biodata.localAddress.replace(/"/g, '""')}"`,
        `"${biodata.height}"`,
        `"${biodata.weight}"`,
        `"${biodata.education}"`,
        `"${biodata.unitDeployedAt}"`,
        biodata.deployedDate.toISOString().split('T')[0],
        `"${biodata.post}"`,
        biodata.aadharNumber,
        biodata.mobileNumber,
        `"${biodata.referencePersonName}"`,
        biodata.photo || '',
        biodata.aadharCardFront || '',
        biodata.aadharCardBack || '',
        `"${biodata.gramSarpanchName || ''}"`,
        biodata.gramSarpanchPhone || '',
        biodata.bankingDetails || '',
        biodata.createdAt.toISOString(),
        biodata.updatedAt.toISOString(),
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }
}
