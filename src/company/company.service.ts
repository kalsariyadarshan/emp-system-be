import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { CompanyRepository } from './infrastructure/persistence/company.repository';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { AreasResponseDto } from './dto/areas-response.dto';
import { Company } from './domain/company';

@Injectable()
export class CompanyService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    // Remove existing company data first
    await this.companyRepository.remove();
    return this.companyRepository.create(createCompanyDto);
  }

  async findOne(): Promise<Company | null> {
    return this.companyRepository.findOne();
  }

  async update(updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    return this.companyRepository.update(updateCompanyDto);
  }

  async remove(): Promise<void> {
    return this.companyRepository.remove();
  }

  async getAreas(): Promise<AreasResponseDto> {
    const company = await this.companyRepository.findOne();
    return {
      areaList: company?.areaList || [],
    };
  }

  private toExtendedJson(value: any): any {
    if (value === null || value === undefined) {
      return value;
    }

    if (value instanceof Date) {
      return { $date: value.toISOString() };
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.toExtendedJson(item));
    }

    if (typeof value === 'object') {
      const bsonType = value._bsontype;

      if (bsonType === 'ObjectId' && typeof value.toHexString === 'function') {
        return { $oid: value.toHexString() };
      }

      if (bsonType === 'Decimal128' && typeof value.toString === 'function') {
        return { $numberDecimal: value.toString() };
      }

      if (bsonType === 'Long' && typeof value.toString === 'function') {
        return { $numberLong: value.toString() };
      }

      if (bsonType === 'Int32' && typeof value.valueOf === 'function') {
        return { $numberInt: String(value.valueOf()) };
      }

      const output: Record<string, any> = {};
      for (const [key, nestedValue] of Object.entries(value)) {
        output[key] = this.toExtendedJson(nestedValue);
      }

      return output;
    }

    return value;
  }

  async exportFullDatabaseBackup() {
    if (!this.connection?.db) {
      throw new ServiceUnavailableException('Database connection is not ready');
    }

    const collectionInfos = await this.connection.db
      .listCollections({}, { nameOnly: true })
      .toArray();

    const collectionNames = collectionInfos
      .map((collection) => collection.name)
      .filter((name) => !name.startsWith('system.'))
      .sort((a, b) => a.localeCompare(b));

    const collections: Array<{
      name: string;
      documentCount: number;
      documents: unknown[];
    }> = [];

    let totalDocuments = 0;

    for (const collectionName of collectionNames) {
      const docs = await this.connection.db
        .collection(collectionName)
        .find({})
        .toArray();

      const convertedDocs = docs.map((doc) => this.toExtendedJson(doc));
      totalDocuments += convertedDocs.length;

      collections.push({
        name: collectionName,
        documentCount: convertedDocs.length,
        documents: convertedDocs,
      });
    }

    return {
      format: 'employee-system.mongodb-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      database: {
        name: this.connection.db.databaseName,
      },
      totals: {
        collections: collections.length,
        documents: totalDocuments,
      },
      restoreHint: {
        note: 'Uses MongoDB Extended JSON. Keep _id and date fields unchanged while restoring.',
      },
      collections,
    };
  }
}
